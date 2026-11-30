import { createSearchConsoleOAuthClient } from "@/lib/searchConsoleAuth";
import { SEARCH_CONSOLE_PROPERTY, type SearchEvidenceRow, type SearchEvidenceSnapshot } from "@/lib/searchEvidenceSnapshot";

export type SearchConsoleSite = { siteUrl: string; permissionLevel: string };
type SitesResponse = { siteEntry?: Array<{ siteUrl?: string; permissionLevel?: string }>; error?: { message?: string } };
type AnalyticsResponse = { rows?: Array<{ keys?: string[]; clicks?: number; impressions?: number; ctr?: number; position?: number }>; error?: { message?: string } };

function requiredRefreshToken() {
  const value = process.env.GOOGLE_SEARCH_CONSOLE_REFRESH_TOKEN?.trim();
  if (!value) throw new Error("Search Console is not configured: missing GOOGLE_SEARCH_CONSOLE_REFRESH_TOKEN.");
  return value;
}

async function accessToken() {
  const client = createSearchConsoleOAuthClient();
  client.setCredentials({ refresh_token: requiredRefreshToken() });
  const result = await client.getAccessToken();
  const token = typeof result === "string" ? result : result?.token;
  if (!token) throw new Error("Google did not return a Search Console access token.");
  return token;
}

export async function listSearchConsoleSites(): Promise<SearchConsoleSite[]> {
  const token = await accessToken();
  const response = await fetch("https://www.googleapis.com/webmasters/v3/sites", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  const payload = (await response.json().catch(() => ({}))) as SitesResponse;
  if (!response.ok) throw new Error(payload.error?.message?.trim() || `Search Console Sites request failed with HTTP ${response.status}.`);
  return (payload.siteEntry ?? []).map((site) => ({ siteUrl: site.siteUrl?.trim() ?? "", permissionLevel: site.permissionLevel?.trim() ?? "" })).filter((site) => Boolean(site.siteUrl));
}

export async function gatherSearchConsoleEvidence(input: { startDate: string; endDate: string; phrases: string[] }): Promise<SearchEvidenceSnapshot> {
  const phrases = [...new Set(input.phrases.map((x) => x.trim()).filter(Boolean))];
  if (!phrases.length) throw new Error("Enter at least one Search Console topic phrase.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(input.endDate) || input.startDate > input.endDate) throw new Error("Choose a valid Search Console date range.");
  const token = await accessToken();
  const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(SEARCH_CONSOLE_PROPERTY)}/searchAnalytics/query`;
  const collected: SearchEvidenceRow[] = [];
  for (const phrase of phrases) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        startDate: input.startDate,
        endDate: input.endDate,
        dimensions: ["query", "page"],
        type: "web",
        dimensionFilterGroups: [{ groupType: "and", filters: [{ dimension: "query", operator: "contains", expression: phrase }] }],
        rowLimit: 250,
      }),
      cache: "no-store",
    });
    const payload = (await response.json().catch(() => ({}))) as AnalyticsResponse;
    if (!response.ok) throw new Error(payload.error?.message?.trim() || `Search Analytics request failed with HTTP ${response.status}.`);
    for (const row of payload.rows ?? []) {
      collected.push({ phrase, query: row.keys?.[0]?.trim() ?? "", page: row.keys?.[1]?.trim() ?? "", clicks: row.clicks ?? 0, impressions: row.impressions ?? 0, ctr: row.ctr ?? 0, position: row.position ?? 0 });
    }
  }
  const unique = new Map<string, SearchEvidenceRow>();
  for (const row of collected) unique.set(`${row.phrase}\u0000${row.query}\u0000${row.page}`, row);
  return {
    version: 1,
    property: SEARCH_CONSOLE_PROPERTY,
    retrievedAt: new Date().toISOString(),
    startDate: input.startDate,
    endDate: input.endDate,
    phrases,
    rows: [...unique.values()].sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks),
    limitations: ["Search Analytics API results are an evidence snapshot of returned top rows and are not guaranteed to include every Search Console data row."],
  };
}

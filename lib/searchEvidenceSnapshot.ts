export const SEARCH_CONSOLE_PROPERTY = "sc-domain:qctoterentals.com";

export type SearchEvidenceRow = {
  phrase: string;
  query: string;
  page: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

export type SearchEvidenceSnapshot = {
  version: 1;
  property: string;
  retrievedAt: string;
  startDate: string;
  endDate: string;
  phrases: string[];
  rows: SearchEvidenceRow[];
  limitations: string[];
};

export function validateSearchEvidenceSnapshot(value: unknown): SearchEvidenceSnapshot {
  if (!value || typeof value !== "object") throw new Error("Search evidence snapshot is invalid.");
  const snapshot = value as Partial<SearchEvidenceSnapshot>;
  if (snapshot.version !== 1) throw new Error("Search evidence snapshot version must be 1.");
  if (typeof snapshot.property !== "string" || !snapshot.property.trim()) throw new Error("Search Console property is required.");
  if (typeof snapshot.retrievedAt !== "string" || !snapshot.retrievedAt.trim()) throw new Error("Retrieval date is required.");
  if (typeof snapshot.startDate !== "string" || !snapshot.startDate.trim()) throw new Error("Start date is required.");
  if (typeof snapshot.endDate !== "string" || !snapshot.endDate.trim()) throw new Error("End date is required.");
  if (!Array.isArray(snapshot.phrases) || snapshot.phrases.some((x) => typeof x !== "string" || !x.trim())) throw new Error("Search phrases must be non-empty strings.");
  if (!Array.isArray(snapshot.rows)) throw new Error("Search evidence rows are required.");
  const rows = snapshot.rows.map((row) => {
    if (!row || typeof row !== "object") throw new Error("A search evidence row is invalid.");
    const item = row as Partial<SearchEvidenceRow>;
    for (const key of ["clicks", "impressions", "ctr", "position"] as const) {
      if (typeof item[key] !== "number" || !Number.isFinite(item[key])) throw new Error(`Search evidence ${key} must be numeric.`);
    }
    return {
      phrase: String(item.phrase ?? "").trim(),
      query: String(item.query ?? "").trim(),
      page: String(item.page ?? "").trim(),
      clicks: item.clicks!, impressions: item.impressions!, ctr: item.ctr!, position: item.position!,
    };
  });
  return {
    version: 1,
    property: snapshot.property.trim(), retrievedAt: snapshot.retrievedAt.trim(),
    startDate: snapshot.startDate.trim(), endDate: snapshot.endDate.trim(),
    phrases: snapshot.phrases.map((x) => x.trim()), rows,
    limitations: Array.isArray(snapshot.limitations) ? snapshot.limitations.filter((x): x is string => typeof x === "string").map((x) => x.trim()).filter(Boolean) : [],
  };
}

export function formatSearchEvidenceSnapshot(snapshot: SearchEvidenceSnapshot) {
  const rows = snapshot.rows.length
    ? snapshot.rows.map((row) => `- Phrase: ${row.phrase}\n  Query: ${row.query}\n  Page: ${row.page}\n  Clicks: ${row.clicks}\n  Impressions: ${row.impressions}\n  CTR: ${(row.ctr * 100).toFixed(2)}%\n  Average position: ${row.position.toFixed(2)}`)
    : ["- No matching Search Console rows were returned for the selected phrases and date range."];
  return `SEARCH CONSOLE EVIDENCE SNAPSHOT\nProperty: ${snapshot.property}\nRetrieved: ${snapshot.retrievedAt}\nDate range: ${snapshot.startDate} through ${snapshot.endDate}\nTopic phrases:\n${snapshot.phrases.map((x) => `- ${x}`).join("\n")}\nReturned query/page rows:\n${rows.join("\n")}\nLimitations:\n${snapshot.limitations.map((x) => `- ${x}`).join("\n") || "- None recorded."}`;
}

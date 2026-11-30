import { editorialCalendar } from "@/config/editorialCalendar";
import { isAdmin, isSameOrigin } from "@/lib/adminAuth";
import { gatherSearchConsoleEvidence } from "@/lib/searchConsole";
import { getStoredSearchEvidence, saveStoredSearchEvidence } from "@/lib/searchEvidenceStore";

const json = (data: unknown, status = 200) => Response.json(data, { status });
type Context = { params: Promise<{ plan: string }> };
async function itemFor(context: Context) { const { plan } = await context.params; const slug = decodeURIComponent(plan); return { slug, item: editorialCalendar.find((x) => x.slug === slug) }; }

export async function GET(_request: Request, context: Context) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  const { slug, item } = await itemFor(context); if (!item) return json({ error: "Publishing-calendar item not found." }, 404);
  return json({ ok: true, snapshot: await getStoredSearchEvidence(slug) });
}

export async function POST(request: Request, context: Context) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  if (!isSameOrigin(request)) return json({ error: "Invalid origin." }, 403);
  const { slug, item } = await itemFor(context); if (!item) return json({ error: "Publishing-calendar item not found." }, 404);
  try {
    const body = await request.json();
    const snapshot = await gatherSearchConsoleEvidence({ startDate: String(body?.startDate ?? ""), endDate: String(body?.endDate ?? ""), phrases: Array.isArray(body?.phrases) ? body.phrases : [] });
    await saveStoredSearchEvidence(slug, item.title, snapshot);
    return json({ ok: true, snapshot });
  } catch (error) { return json({ error: error instanceof Error ? error.message : "Search evidence could not be gathered." }, 400); }
}

import { editorialCalendar } from "@/config/editorialCalendar";
import { isAdmin, isSameOrigin } from "@/lib/adminAuth";
import {
  approveStoredOpportunityBrief,
  getStoredOpportunityBrief,
  rejectStoredOpportunityBrief,
  reopenStoredOpportunityBrief,
  saveLoadedOpportunityBrief,
} from "@/lib/opportunityBriefStore";
import {
  decideExternalResource,
  decideExternalSource,
  getExternalResourceReview,
} from "@/lib/externalResourceReviewStore";
import { getPrisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ planSlug: string }> };
function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}
async function resolveTitle(planSlug: string) {
  const article = await getPrisma().article.findUnique({
    where: { slug: planSlug },
    select: { title: true },
  });
  if (article) return article.title?.trim() || "Untitled article";
  return editorialCalendar.find((item) => item.slug === planSlug)?.title ?? null;
}
async function responseFor(planSlug: string) {
  const stored = await getStoredOpportunityBrief(planSlug);
  const resourceReview = stored
    ? await getExternalResourceReview(planSlug, stored.brief)
    : [];
  return { ok: true, stored, resourceReview };
}

export async function GET(_request: Request, context: RouteContext) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  const { planSlug: encoded } = await context.params;
  return json(await responseFor(decodeURIComponent(encoded)));
}

export async function POST(request: Request, context: RouteContext) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  if (!isSameOrigin(request)) return json({ error: "Invalid origin." }, 403);
  const { planSlug: encoded } = await context.params;
  const planSlug = decodeURIComponent(encoded);
  const title = await resolveTitle(planSlug);
  if (!title) return json({ error: "Article or planned opportunity not found." }, 404);
  try {
    await saveLoadedOpportunityBrief(planSlug, title, (await request.json())?.brief);
    return json(await responseFor(planSlug));
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "The Opportunity Brief could not be loaded." }, 400);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  if (!isSameOrigin(request)) return json({ error: "Invalid origin." }, 403);
  const { planSlug: encoded } = await context.params;
  const planSlug = decodeURIComponent(encoded);
  try {
    const body = await request.json();
    if (body?.action === "approve") await approveStoredOpportunityBrief(planSlug);
    else if (body?.action === "reopen") await reopenStoredOpportunityBrief(planSlug);
    else if (body?.action === "approve-source" || body?.action === "reject-source") {
      if (typeof body.sourceId !== "string") throw new Error("Source ID is required.");
      await decideExternalSource({
        sourceId: body.sourceId,
        decision: body.action === "approve-source" ? "APPROVED" : "REJECTED",
        notes: typeof body.notes === "string" ? body.notes : "",
      });
    } else if (body?.action === "approve-resource" || body?.action === "reject-resource") {
      if (typeof body.resourceId !== "string") throw new Error("Resource ID is required.");
      await decideExternalResource({
        resourceId: body.resourceId,
        decision: body.action === "approve-resource" ? "APPROVED" : "REJECTED",
        notes: typeof body.notes === "string" ? body.notes : "",
      });
    } else return json({ error: "Unsupported action." }, 400);
    return json(await responseFor(planSlug));
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "The Opportunity Brief could not be updated." }, 400);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  if (!isSameOrigin(request)) return json({ error: "Invalid origin." }, 403);
  const { planSlug: encoded } = await context.params;
  const planSlug = decodeURIComponent(encoded);
  await rejectStoredOpportunityBrief(planSlug);
  return json({ ok: true, deleted: true });
}

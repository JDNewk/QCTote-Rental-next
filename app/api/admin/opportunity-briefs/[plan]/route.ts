import { editorialCalendar } from "@/config/editorialCalendar";
import { isAdmin, isSameOrigin } from "@/lib/adminAuth";
import {
  approveStoredOpportunityBrief,
  getStoredOpportunityBrief,
  rejectStoredOpportunityBrief,
  reopenStoredOpportunityBrief,
  saveLoadedOpportunityBrief,
} from "@/lib/opportunityBriefStore";

const json = (data: unknown, status = 200) => Response.json(data, { status });
type RouteContext = { params: Promise<{ plan: string }> };

async function contextData(context: RouteContext) {
  const { plan } = await context.params;
  const planSlug = decodeURIComponent(plan);
  return {
    planSlug,
    item: editorialCalendar.find((entry) => entry.slug === planSlug),
  };
}

export async function GET(_request: Request, context: RouteContext) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  const { planSlug, item } = await contextData(context);
  if (!item) return json({ error: "Publishing-calendar item not found." }, 404);
  const stored = await getStoredOpportunityBrief(planSlug);
  return json({ ok: true, stored });
}

export async function POST(request: Request, context: RouteContext) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  if (!isSameOrigin(request)) return json({ error: "Invalid origin." }, 403);
  const { planSlug, item } = await contextData(context);
  if (!item) return json({ error: "Publishing-calendar item not found." }, 404);

  try {
    const body = await request.json();
    const brief = await saveLoadedOpportunityBrief(
      planSlug,
      item.title,
      body?.brief ?? body,
    );
    return json({ ok: true, status: "LOADED", brief });
  } catch (error) {
    return json(
      {
        error:
          error instanceof Error
            ? error.message
            : "The Opportunity Brief could not be loaded.",
      },
      400,
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  if (!isSameOrigin(request)) return json({ error: "Invalid origin." }, 403);
  const { planSlug, item } = await contextData(context);
  if (!item) return json({ error: "Publishing-calendar item not found." }, 404);

  try {
    const body = await request.json().catch(() => ({}));
    const action = body?.action === "reopen" ? "reopen" : "approve";
    const brief =
      action === "reopen"
        ? await reopenStoredOpportunityBrief(planSlug)
        : await approveStoredOpportunityBrief(planSlug);
    return json({
      ok: true,
      status: action === "reopen" ? "LOADED" : "APPROVED",
      brief,
    });
  } catch (error) {
    return json(
      {
        error:
          error instanceof Error
            ? error.message
            : "The Opportunity Brief could not be updated.",
      },
      400,
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  if (!isSameOrigin(request)) return json({ error: "Invalid origin." }, 403);
  const { planSlug, item } = await contextData(context);
  if (!item) return json({ error: "Publishing-calendar item not found." }, 404);

  try {
    await rejectStoredOpportunityBrief(planSlug);
    return json({ ok: true, deleted: true });
  } catch (error) {
    return json(
      {
        error:
          error instanceof Error
            ? error.message
            : "The Opportunity Brief could not be rejected.",
      },
      500,
    );
  }
}

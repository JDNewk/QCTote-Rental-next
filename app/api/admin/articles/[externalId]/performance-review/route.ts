import { isAdmin, isSameOrigin } from "@/lib/adminAuth";
import { getPrisma } from "@/lib/prisma";
import { gatherSearchConsoleEvidence } from "@/lib/searchConsole";
import {
  getStoredSearchEvidenceHistory,
  saveStoredSearchEvidence,
} from "@/lib/searchEvidenceStore";
import {
  articleReviewState,
  compareSearchEvidence,
} from "@/lib/articlePerformanceReview";
import {
  getStoredOpportunityBrief,
  reopenStoredOpportunityBrief,
} from "@/lib/opportunityBriefStore";

const json = (data: unknown, status = 200) => Response.json(data, { status });
type Context = { params: Promise<{ externalId: string }> };

async function articleFor(context: Context) {
  const { externalId } = await context.params;
  const article = await getPrisma().article.findUnique({
    where: { externalId },
    select: {
      externalId: true,
      title: true,
      slug: true,
      publishedAt: true,
      lastReviewedAt: true,
    },
  });
  return { externalId, article };
}

export async function GET(_request: Request, context: Context) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  const { article } = await articleFor(context);
  if (!article) return json({ error: "The article was not found." }, 404);
  if (!article.slug || !article.publishedAt) {
    return json({ error: "Only published articles with a slug can be reviewed." }, 400);
  }
  const history = await getStoredSearchEvidenceHistory(article.slug);
  const latest = history.at(-1) ?? null;
  const previous = history.length > 1 ? history.at(-2) ?? null : null;
  return json({
    ok: true,
    article: {
      title: article.title,
      slug: article.slug,
      publishedAt: article.publishedAt,
      lastReviewedAt: article.lastReviewedAt,
    },
    reviewState: articleReviewState({
      publishedAt: article.publishedAt,
      lastReviewedAt: article.lastReviewedAt,
    }),
    historyCount: history.length,
    latest,
    previous,
    comparison: latest ? compareSearchEvidence(previous, latest) : null,
  });
}

export async function POST(request: Request, context: Context) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  if (!isSameOrigin(request)) return json({ error: "Invalid origin." }, 403);
  const { article } = await articleFor(context);
  if (!article) return json({ error: "The article was not found." }, 404);
  if (!article.slug || !article.publishedAt) {
    return json({ error: "Only published articles with a slug can be reviewed." }, 400);
  }
  try {
    const body = await request.json();
    const snapshot = await gatherSearchConsoleEvidence({
      startDate: String(body?.startDate ?? ""),
      endDate: String(body?.endDate ?? ""),
      phrases: Array.isArray(body?.phrases) ? body.phrases : [],
    });
    const existing = await getStoredSearchEvidenceHistory(article.slug);
    await saveStoredSearchEvidence(
      article.slug,
      article.title?.trim() || article.slug,
      snapshot,
    );
    const previous = existing.at(-1) ?? null;
    return json({
      ok: true,
      snapshot,
      comparison: compareSearchEvidence(previous, snapshot),
    });
  } catch (error) {
    return json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Search evidence could not be refreshed.",
      },
      400,
    );
  }
}

export async function PATCH(request: Request, context: Context) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  if (!isSameOrigin(request)) return json({ error: "Invalid origin." }, 403);
  const { article } = await articleFor(context);
  if (!article) return json({ error: "The article was not found." }, 404);
  if (!article.slug || !article.publishedAt) {
    return json({ error: "Only published articles with a slug can be reviewed." }, 400);
  }
  try {
    const body = await request.json();
    const action = String(body?.action ?? "");
    if (action === "complete") {
      const reviewedAt = new Date();
      await getPrisma().article.update({
        where: { externalId: article.externalId },
        data: { lastReviewedAt: reviewedAt },
      });
      return json({ ok: true, reviewedAt });
    }
    if (action === "startOpportunityReview") {
      const stored = await getStoredOpportunityBrief(article.slug);
      if (!stored) {
        return json(
          {
            error:
              "No database-backed Opportunity Brief exists for this article. Create or load an Opportunity Brief before starting a rewrite review.",
          },
          400,
        );
      }
      if (stored.status === "APPROVED") {
        await reopenStoredOpportunityBrief(article.slug);
      }
      return json({ ok: true, status: "LOADED", slug: article.slug });
    }
    return json({ error: "The performance-review action is not supported." }, 400);
  } catch (error) {
    return json(
      {
        error:
          error instanceof Error
            ? error.message
            : "The article review could not be updated.",
      },
      400,
    );
  }
}

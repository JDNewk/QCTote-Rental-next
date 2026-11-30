import { getArticleOpportunityBrief } from "@/config/articleOpportunityBriefs";
import { isAdmin, isSameOrigin } from "@/lib/adminAuth";
import { validateReplacementPackage } from "@/lib/articleReplacementPrompt";
import {
  deleteStoredPreparedArticlePackage,
  getStoredPreparedArticlePackage,
  saveStoredPreparedArticlePackage,
} from "@/lib/preparedArticlePackageStore";
import { getPrisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ slug: string }> };

function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

async function getReplacementArticle(context: RouteContext) {
  const { slug } = await context.params;
  const articleSlug = decodeURIComponent(slug);
  const article = await getPrisma().article.findUnique({
    where: { slug: articleSlug },
    select: { slug: true },
  });
  return { article, articleSlug };
}


export async function GET(_request: Request, context: RouteContext) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  const { article, articleSlug } = await getReplacementArticle(context);
  if (!article || !getArticleOpportunityBrief(articleSlug)) {
    return json({ error: "Approved rewrite opportunity not found." }, 404);
  }
  try {
    const articlePackage = await getStoredPreparedArticlePackage(articleSlug);
    return json({ ok: true, exists: Boolean(articlePackage), articlePackage });
  } catch (error) {
    console.error("Replacement package read error:", error);
    return json({ error: "The replacement package could not be read." }, 500);
  }
}

export async function POST(request: Request, context: RouteContext) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  if (!isSameOrigin(request)) return json({ error: "Invalid origin." }, 403);
  const { article, articleSlug } = await getReplacementArticle(context);
  if (!article || !getArticleOpportunityBrief(articleSlug)) {
    return json({ error: "Approved rewrite opportunity not found." }, 404);
  }
  try {
    const body = await request.json();
    const articlePackage = validateReplacementPackage(
      body?.articlePackage ?? body,
      articleSlug,
    );
    const saved = await saveStoredPreparedArticlePackage(articleSlug, articlePackage);
    return json({ ok: true, articlePackage: saved });
  } catch (error) {
    return json(
      { error: error instanceof Error ? error.message : "The replacement package could not be saved." },
      400,
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  if (!isSameOrigin(request)) return json({ error: "Invalid origin." }, 403);
  const { article, articleSlug } = await getReplacementArticle(context);
  if (!article) return json({ error: "Article not found." }, 404);
  await deleteStoredPreparedArticlePackage(articleSlug);
  return json({ ok: true, deleted: true });
}

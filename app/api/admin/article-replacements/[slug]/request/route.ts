import { isAdmin } from "@/lib/adminAuth";
import {
  buildArticleReplacementRequest,
  type PublishedArticleForReplacement,
  type ReplacementArticleSnapshot,
} from "@/lib/articleReplacementPrompt";
import { getApprovedRewriteResearch } from "@/lib/approvedRewriteResearch";
import { getApprovedExternalResources } from "@/lib/externalResourceReviewStore";
import { getPrisma } from "@/lib/prisma";
import { buildStoredBriefReplacementRequest } from "@/lib/storedArticleReplacementPrompt";

type RouteContext = { params: Promise<{ slug: string }> };
type PublishedArticleRow = { title: string | null; slug: string | null };

function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

export async function GET(_request: Request, context: RouteContext) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);

  const { slug } = await context.params;
  const articleSlug = decodeURIComponent(slug);
  const prisma = getPrisma();
  const now = new Date();

  const [article, publishedRows, approvedResearch] = await Promise.all([
    prisma.article.findUnique({ where: { slug: articleSlug } }),
    prisma.article.findMany({
      where: {
        slug: { not: null },
        publishedAt: { not: null, lte: now },
      },
      select: { title: true, slug: true },
      orderBy: { publishedAt: "desc" },
    }),
    getApprovedRewriteResearch(articleSlug),
  ]);

  if (!article) return json({ error: "Article not found." }, 404);
  if (!approvedResearch) {
    return json({ error: "Approved rewrite research not found." }, 404);
  }

  const publishedArticles: PublishedArticleForReplacement[] = (
    publishedRows as PublishedArticleRow[]
  )
    .filter(
      (item): item is { title: string; slug: string } =>
        Boolean(item.title?.trim() && item.slug?.trim()),
    )
    .filter((item) => item.slug !== articleSlug);

  const articleSnapshot: ReplacementArticleSnapshot = {
    title: article.title ?? "",
    slug: articleSlug,
    subtitle: article.subtitle ?? "",
    category: article.category ?? "Moving Tips",
    authorName: article.authorName ?? "QC Tote Rental Editorial Team",
    readTime: article.readTime ?? "",
    metaTitle: article.metaTitle ?? "",
    metaDescription: article.metaDescription ?? "",
    facebookBlurb: article.facebookBlurb ?? "",
    contentHtml: article.contentHtml ?? "",
  };

  if (approvedResearch.source === "stored") {
    const approvedExternalResources = await getApprovedExternalResources(
      articleSlug,
      approvedResearch.brief,
    );

    const request = buildStoredBriefReplacementRequest({
      article: articleSnapshot,
      publishedArticles,
      brief: approvedResearch.brief,
      approvedExternalResources,
    });

    return json({ ok: true, request });
  }

  const request = buildArticleReplacementRequest({
    article: articleSnapshot,
    publishedArticles,
  });

  return json({ ok: true, request });
}

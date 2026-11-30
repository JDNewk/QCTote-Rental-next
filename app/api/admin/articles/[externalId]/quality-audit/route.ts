import { isAdmin } from "@/lib/adminAuth";
import { getPrisma } from "@/lib/prisma";
import { getApprovedOpportunityBriefView } from "@/lib/approvedOpportunityBrief";
import { auditArticleQuality } from "@/lib/articleQualityAudit";

type RouteContext = {
  params: Promise<{ externalId: string }>;
};

type PublishedSlugRow = {
  slug: string | null;
};

export async function GET(_request: Request, { params }: RouteContext) {
  if (!(await isAdmin())) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const { externalId } = await params;
    const prisma = getPrisma();
    const article = await prisma.article.findUnique({
      where: { externalId },
      select: {
        title: true,
        slug: true,
        contentHtml: true,
        metaTitle: true,
        metaDescription: true,
        imageUrl: true,
        facebookBlurb: true,
        facebookPostingEnabled: true,
      },
    });

    if (!article) {
      return Response.json({ error: "The article was not found." }, { status: 404 });
    }

    const slug = article.slug?.trim() ?? "";
    const [brief, publishedRowsResult] = await Promise.all([
      slug ? getApprovedOpportunityBriefView(slug) : Promise.resolve(null),
      prisma.article.findMany({
        where: {
          slug: { not: null },
          publishedAt: { not: null, lte: new Date() },
        },
        select: { slug: true },
      }),
    ]);

    const publishedRows = publishedRowsResult as PublishedSlugRow[];
    const publishedArticles = publishedRows
      .map((row: PublishedSlugRow) => row.slug?.trim() ?? "")
      .filter((publishedSlug: string): publishedSlug is string => Boolean(publishedSlug))
      .map((publishedSlug: string) => ({ slug: publishedSlug }));

    return Response.json({
      ok: true,
      audit: auditArticleQuality({ article, brief, publishedArticles }),
    });
  } catch (error) {
    console.error("Article quality audit error:", error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "The article quality audit could not be completed.",
      },
      { status: 400 },
    );
  }
}

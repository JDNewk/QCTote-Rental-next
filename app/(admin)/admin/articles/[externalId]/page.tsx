import { notFound } from "next/navigation";
import ArticleEditor from "@/components/admin/ArticleEditor";
import { requireAdmin } from "@/lib/adminAuth";
import { getPrisma } from "@/lib/prisma";

export const instant = false;

type PublishedArticleRow = { title: string | null; slug: string | null };

export default async function EditArticlePage({ params }: { params: Promise<{ externalId: string }> }) {
  await requireAdmin();
  const { externalId } = await params;
  const prisma = getPrisma();
  const now = new Date();
  const [article, publishedRows] = await Promise.all([
    prisma.article.findUnique({ where: { externalId } }),
    prisma.article.findMany({
      where: { slug: { not: null }, publishedAt: { not: null, lte: now } },
      select: { title: true, slug: true },
      orderBy: { publishedAt: "desc" },
    }),
  ]);
  if (!article) notFound();

  const publishedArticles = (publishedRows as PublishedArticleRow[])
    .filter((item): item is { title: string; slug: string } => Boolean(item.title?.trim() && item.slug?.trim()))
    .filter((item) => item.slug !== article.slug);

  return <ArticleEditor publishedArticles={publishedArticles} initialArticle={{
    externalId: article.externalId,
    title: article.title ?? "", slug: article.slug ?? "", subtitle: article.subtitle ?? "",
    category: article.category ?? "Moving Tips", authorName: article.authorName ?? "QC Tote Rental Editorial Team",
    imageUrl: article.imageUrl ?? "", readTime: article.readTime ?? "", metaTitle: article.metaTitle ?? "",
    metaDescription: article.metaDescription ?? "", contentHtml: article.contentHtml ?? "",
    publishedAt: article.publishedAt?.toISOString() ?? "", revisedAt: article.revisedAt?.toISOString() ?? "",
    facebookBlurb: article.facebookBlurb ?? "", facebookPostingEnabled: article.facebookPostingEnabled,
    facebookPostStatus: article.facebookPostStatus, facebookPostUrl: article.facebookPostUrl ?? "",
    facebookPostedAt: article.facebookPostedAt?.toISOString() ?? "", facebookPostError: article.facebookPostError ?? "",
  }} />;
}

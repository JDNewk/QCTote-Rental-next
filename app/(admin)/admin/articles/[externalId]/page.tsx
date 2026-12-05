import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleEditor from "@/components/admin/ArticleEditor";
import ArticleQualityAudit from "@/components/admin/ArticleQualityAudit";
import { requireAdmin } from "@/lib/adminAuth";
import { getApprovedRewriteResearch } from "@/lib/approvedRewriteResearch";
import { getPrisma } from "@/lib/prisma";
export const instant = false;
type PublishedArticleRow = { title: string | null; slug: string | null };
type EditArticlePageProps = { params: Promise<{ externalId: string }>; searchParams: Promise<{ workflow?: string | string[] }> };
export default async function EditArticlePage({ params, searchParams }: EditArticlePageProps) {
  await requireAdmin();
  const { externalId } = await params;
  const query = await searchParams;
  const workflow = Array.isArray(query.workflow) ? query.workflow[0] : query.workflow;
  const prisma = getPrisma();
  const now = new Date();
  const [article, publishedRows] = await Promise.all([
    prisma.article.findUnique({ where: { externalId } }),
    prisma.article.findMany({ where: { slug: { not: null }, publishedAt: { not: null, lte: now } }, select: { title: true, slug: true }, orderBy: { publishedAt: "desc" } }),
  ]);
  if (!article) notFound();
  const approvedRewriteResearch = article.slug ? await getApprovedRewriteResearch(article.slug) : null;
  const showReplacementWorkflow = workflow === "rewrite" && Boolean(approvedRewriteResearch);
  const rewriteRequestedWithoutApproval = workflow === "rewrite" && !approvedRewriteResearch;
  const publishedArticles = (publishedRows as PublishedArticleRow[]).filter((item): item is { title: string; slug: string } => Boolean(item.title?.trim() && item.slug?.trim())).filter((item) => item.slug !== article.slug);
  return <>
    <div className="mx-auto max-w-5xl px-6 pt-10">
      <ArticleQualityAudit externalId={article.externalId} />
      <div className="mt-4 flex flex-wrap gap-3">
        {article.slug ? <Link href={`/admin/articles/${encodeURIComponent(article.externalId)}/research`} className="rounded-lg border border-violet-300 bg-white px-4 py-2 text-sm font-bold text-violet-800">{approvedRewriteResearch ? "Review Research" : "Research & Rewrite"}</Link> : null}
        {approvedRewriteResearch ? <Link href={`/admin/articles/${encodeURIComponent(article.externalId)}?workflow=rewrite`} className="rounded-lg bg-violet-700 px-4 py-2 text-sm font-bold text-white">Rewrite Article</Link> : null}
      </div>
      {rewriteRequestedWithoutApproval ? <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-900">Rewrite Assist is locked until research for this article is approved. Use Research & Rewrite first.</p> : null}
    </div>
    <ArticleEditor publishedArticles={publishedArticles} showReplacementWorkflow={showReplacementWorkflow} initialArticle={{externalId:article.externalId,title:article.title??"",slug:article.slug??"",subtitle:article.subtitle??"",category:article.category??"Moving Tips",authorName:article.authorName??"QC Tote Rental Editorial Team",imageUrl:article.imageUrl??"",readTime:article.readTime??"",metaTitle:article.metaTitle??"",metaDescription:article.metaDescription??"",contentHtml:article.contentHtml??"",publishedAt:article.publishedAt?.toISOString()??"",revisedAt:article.revisedAt?.toISOString()??"",facebookBlurb:article.facebookBlurb??"",facebookPostingEnabled:article.facebookPostingEnabled,facebookPostStatus:article.facebookPostStatus,facebookPostUrl:article.facebookPostUrl??"",facebookPostedAt:article.facebookPostedAt?.toISOString()??"",facebookPostError:article.facebookPostError??""}} />
  </>;
}

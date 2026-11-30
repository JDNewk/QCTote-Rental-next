import Link from "next/link";
import { notFound } from "next/navigation";
import ArticlePerformanceReview from "@/components/admin/ArticlePerformanceReview";
import { requireAdmin } from "@/lib/adminAuth";
import { getPrisma } from "@/lib/prisma";
import { getStoredSearchEvidence } from "@/lib/searchEvidenceStore";
import { getArticleOpportunityBrief } from "@/config/articleOpportunityBriefs";

export const instant = false;

function titlePhrase(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default async function PerformanceReviewPage({
  params,
}: {
  params: Promise<{ externalId: string }>;
}) {
  await requireAdmin();
  const { externalId } = await params;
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

  if (!article) notFound();

  if (!article.slug || !article.publishedAt) {
    return (
      <main className="min-h-screen bg-slate-100 px-6 py-10">
        <div className="mx-auto max-w-4xl">
          <Link href="/admin" className="font-bold text-slate-700">Back to all articles</Link>
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-6 font-semibold text-amber-900">
            Only published articles with a slug can enter the six-month performance review.
          </div>
        </div>
      </main>
    );
  }

  const latest = await getStoredSearchEvidence(article.slug);
  const legacyBrief = getArticleOpportunityBrief(article.slug);
  const normalizedTitle = titlePhrase(article.title?.trim() || "");
  const initialPhrases = latest?.phrases?.length
    ? latest.phrases
    : legacyBrief?.searchEvidence.observedQueries?.length
      ? legacyBrief.searchEvidence.observedQueries
      : normalizedTitle
        ? [normalizedTitle]
        : [];

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-10">
      <div className="mx-auto max-w-4xl">
        <Link href="/admin" className="font-bold text-slate-700">Back to all articles</Link>
        <div className="mt-6">
          <ArticlePerformanceReview
            externalId={article.externalId}
            title={article.title?.trim() || "Untitled article"}
            slug={article.slug}
            publishedAt={article.publishedAt.toISOString()}
            lastReviewedAt={article.lastReviewedAt?.toISOString() ?? null}
            initialSnapshot={latest}
            initialPhrases={initialPhrases}
          />
        </div>
      </div>
    </main>
  );
}

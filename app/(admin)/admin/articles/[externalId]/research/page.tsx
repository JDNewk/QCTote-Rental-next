import Link from "next/link";
import { notFound } from "next/navigation";
import OpportunityBriefActions from "@/components/admin/OpportunityBriefActions";
import SearchEvidenceActions from "@/components/admin/SearchEvidenceActions";
import { requireAdmin } from "@/lib/adminAuth";
import { buildExistingArticleOpportunityBriefRequest } from "@/lib/existingArticleOpportunityBriefPrompt";
import { getStoredOpportunityBrief } from "@/lib/opportunityBriefStore";
import { getPrisma } from "@/lib/prisma";
import { getStoredSearchEvidence } from "@/lib/searchEvidenceStore";

export const instant = false;

type ResearchPageProps = {
  params: Promise<{ externalId: string }>;
};

type PublishedArticleRow = {
  title: string | null;
  slug: string | null;
};

function initialPhrases(title: string, slug: string) {
  return Array.from(
    new Set([
      title.trim().toLowerCase(),
      slug.replaceAll("-", " ").trim().toLowerCase(),
    ].filter(Boolean)),
  ).slice(0, 5);
}

export default async function ExistingArticleResearchPage({ params }: ResearchPageProps) {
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

  if (!article || !article.slug) notFound();

  const publishedArticles = (publishedRows as PublishedArticleRow[])
    .filter(
      (item): item is { title: string; slug: string } =>
        Boolean(item.title?.trim() && item.slug?.trim()),
    )
    .filter((item) => item.slug !== article.slug);

  const [evidenceSnapshot, storedBrief] = await Promise.all([
    getStoredSearchEvidence(article.slug),
    getStoredOpportunityBrief(article.slug),
  ]);

  const request = buildExistingArticleOpportunityBriefRequest(
    {
      title: article.title?.trim() || "Untitled article",
      slug: article.slug,
      subtitle: article.subtitle ?? "",
      metaTitle: article.metaTitle ?? "",
      metaDescription: article.metaDescription ?? "",
      contentHtml: article.contentHtml ?? "",
    },
    evidenceSnapshot,
    publishedArticles,
  );

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-10 text-slate-950">
      <div className="mx-auto max-w-5xl">
        <Link
          href={`/admin/articles/${encodeURIComponent(article.externalId)}`}
          className="font-bold text-slate-700"
        >
          Back to article
        </Link>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-bold uppercase tracking-widest text-violet-700">
            Existing article research
          </p>
          <h1 className="mt-2 text-3xl font-black">{article.title || "Untitled article"}</h1>
          <p className="mt-2 text-sm font-semibold text-slate-600">/{article.slug}</p>
          <p className="mt-4 text-slate-700">
            Gather evidence, create and review an Opportunity Brief, then approve qualifying research before using Rewrite Assist.
          </p>
        </div>

        <div className="mt-6 space-y-6">
          <SearchEvidenceActions
            planSlug={article.slug}
            initialSnapshot={evidenceSnapshot}
            initialPhrases={initialPhrases(article.title?.trim() || article.slug, article.slug)}
          />

          <OpportunityBriefActions
            planSlug={article.slug}
            request={request}
            evidenceSnapshot={evidenceSnapshot}
            publishedArticles={publishedArticles}
            initialStored={
              storedBrief
                ? { status: storedBrief.status, brief: storedBrief.brief }
                : null
            }
          />
        </div>
      </div>
    </main>
  );
}

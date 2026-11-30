import Link from "next/link";
import { connection } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import { editorialCalendar } from "@/config/editorialCalendar";
import { getArticleOpportunityBrief } from "@/config/articleOpportunityBriefs";
import {
  buildOpportunityBriefRequest,
  getArticleOpportunityCandidate,
} from "@/config/articleOpportunityCandidates";
import CopyOpportunityBriefRequestButton from "@/components/admin/CopyOpportunityBriefRequestButton";
import CopyRecoveryPackageRequestButton from "@/components/admin/CopyRecoveryPackageRequestButton";
import CalendarPackageActions from "@/components/admin/CalendarPackageActions";
import CopyPackageRequestButton from "@/components/admin/CopyPackageRequestButton";
import PublishingCalendar from "@/components/admin/PublishingCalendar";
import SearchConsoleConnectCard from "@/components/admin/SearchConsoleConnectCard";
import { buildArticlePackageRequest } from "@/lib/articlePackagePrompt";
import { buildArticleRecoveryPackageRequest } from "@/lib/articleRecoveryPackagePrompt";
import { articleReviewState } from "@/lib/articlePerformanceReview";

export const instant = false;
type PrismaClient = ReturnType<typeof getPrisma>;
type AdminArticle = Awaited<ReturnType<PrismaClient["article"]["findMany"]>>[number];
type PreparedPackageSlugRow = { planSlug: string };
type PublishedArticleLinkRow = { title: string | null; slug: string | null };

function formatCentralDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Chicago",
    timeZoneName: "short",
  }).format(date);
}
function formatPlanDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "America/Chicago",
  }).format(new Date(`${value}T12:00:00-06:00`));
}
function facebookStatusLabel(status: AdminArticle["facebookPostStatus"]) {
  switch (status) {
    case "PENDING": return "Pending";
    case "POSTED": return "Posted";
    case "FAILED": return "Failed";
    case "REMOVED": return "Removed";
    default: return "Not requested";
  }
}
function facebookStatusClass(status: AdminArticle["facebookPostStatus"]) {
  switch (status) {
    case "PENDING": return "bg-amber-100 text-amber-800";
    case "POSTED": return "bg-blue-100 text-blue-800";
    case "FAILED": return "bg-red-100 text-red-800";
    case "REMOVED": return "bg-slate-200 text-slate-700";
    default: return "bg-slate-100 text-slate-600";
  }
}

export default async function AdminPage() {
  await connection();
  await requireAdmin();
  const prisma = getPrisma();
  const now = new Date();
  const [articlesResult, preparedPackagesResult, publishedArticlesResult] = await Promise.all([
    prisma.article.findMany({
      orderBy: [
        { publishedAt: { sort: "desc", nulls: "last" } },
        { updatedAt: "desc" },
      ],
    }),
    prisma.preparedArticlePackage.findMany({ select: { planSlug: true } }),
    prisma.article.findMany({
      where: { slug: { not: null }, publishedAt: { not: null, lte: now } },
      select: { title: true, slug: true },
      orderBy: { publishedAt: "desc" },
    }),
  ]);

  const articles: AdminArticle[] = articlesResult;
  const preparedPackages: PreparedPackageSlugRow[] = preparedPackagesResult;
  const preparedPackageSlugs = preparedPackages.map((item) => item.planSlug);
  const preparedPackageSet = new Set(preparedPackageSlugs);
  const articleSlugSet = new Set(
    articles.map((article) => article.slug?.trim()).filter((slug): slug is string => Boolean(slug)),
  );
  const unmatchedCalendarItems = editorialCalendar.filter((item) => !articleSlugSet.has(item.slug));
  const publishedArticles = (publishedArticlesResult as PublishedArticleLinkRow[])
    .filter((article): article is { title: string; slug: string } => Boolean(article.title?.trim() && article.slug?.trim()))
    .map((article) => ({ title: article.title, slug: article.slug }));

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-lime-600">QC Tote Rental</p>
            <h1 className="mt-2 text-4xl font-black text-slate-950">Article Editor</h1>
            <p className="mt-2 text-slate-600">Create, edit, preview, schedule, publish, and review blog articles.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/blog" className="rounded-lg border border-slate-300 bg-white px-5 py-3 font-bold text-slate-800 hover:border-lime-500">View Blog</Link>
            <Link href="/admin/articles/new" className="rounded-lg bg-slate-950 px-5 py-3 font-bold text-white hover:bg-lime-500 hover:text-slate-950">New Article</Link>
          </div>
        </div>

        <SearchConsoleConnectCard />
        <PublishingCalendar
          articles={articles.map((article) => ({
            externalId: article.externalId,
            slug: article.slug,
            publishedAt: article.publishedAt,
            revisedAt: article.revisedAt,
            lastReviewedAt: article.lastReviewedAt,
            facebookBlurb: article.facebookBlurb,
            facebookPostingEnabled: article.facebookPostingEnabled,
            facebookPostStatus: article.facebookPostStatus,
            facebookPostUrl: article.facebookPostUrl,
            facebookPostError: article.facebookPostError,
          }))}
          storedPackageSlugs={preparedPackageSlugs}
          publishedArticles={publishedArticles}
        />

        <section className="mt-10">
          <div className="mb-4">
            <h2 className="text-2xl font-black text-slate-950">All articles and planned work</h2>
            <p className="mt-1 text-sm text-slate-600">Every database article plus unmatched Publishing Calendar work, with editorial growth, Facebook, and six-month review status.</p>
          </div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {articles.length === 0 && unmatchedCalendarItems.length === 0 ? (
              <div className="p-10 text-center text-slate-600">No articles or planned work yet.</div>
            ) : (
              <div className="divide-y divide-slate-200">
                {articles.map((article) => {
                  const isPublished = Boolean(article.publishedAt && article.publishedAt <= now);
                  const isScheduled = Boolean(article.publishedAt && article.publishedAt > now);
                  const status = isPublished ? "Published" : isScheduled ? "Scheduled" : "Draft";
                  const brief = article.slug ? getArticleOpportunityBrief(article.slug) : null;
                  const candidate = article.slug && !brief ? getArticleOpportunityCandidate(article.slug) : null;
                  const completed = Boolean(brief && article.revisedAt);
                  const replacement = Boolean(brief && article.slug && preparedPackageSet.has(article.slug));
                  const growth = brief
                    ? completed
                      ? "Completed"
                      : replacement
                        ? "Package Ready"
                        : "Rewrite Needed"
                    : candidate
                      ? "Needs Opportunity Brief"
                      : null;
                  const reviewState = article.publishedAt && article.publishedAt <= now
                    ? articleReviewState({ publishedAt: article.publishedAt, lastReviewedAt: article.lastReviewedAt, now })
                    : null;
                  const briefRequest = candidate
                    ? buildOpportunityBriefRequest({
                        title: article.title?.trim() || "Untitled article",
                        slug: article.slug!,
                        priority: candidate.priority,
                        reason: candidate.reason,
                      })
                    : null;
                  const detail = isPublished && article.publishedAt
                    ? `Published ${formatCentralDateTime(article.publishedAt)}`
                    : isScheduled && article.publishedAt
                      ? `Scheduled for ${formatCentralDateTime(article.publishedAt)}`
                      : "Not publicly visible";

                  return (
                    <div key={article.externalId} className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="truncate text-xl font-black text-slate-950">{article.title || "Untitled article"}</h3>
                          <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${isPublished ? "bg-lime-100 text-lime-800" : isScheduled ? "bg-blue-100 text-blue-800" : "bg-slate-200 text-slate-700"}`}>{status}</span>
                          {brief ? (
                            <>
                              <span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-800">Brief Approved · {brief.priority}</span>
                              <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${completed ? "bg-lime-100 text-lime-800" : replacement ? "bg-blue-100 text-blue-800" : "bg-violet-100 text-violet-800"}`}>{growth}</span>
                            </>
                          ) : candidate ? (
                            <>
                              <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-900">Opportunity · {candidate.priority}</span>
                              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-900">{growth}</span>
                            </>
                          ) : null}
                          {reviewState ? (
                            <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${reviewState.due ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-800"}`}>{reviewState.label}</span>
                          ) : null}
                          <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${facebookStatusClass(article.facebookPostStatus)}`}>Facebook: {facebookStatusLabel(article.facebookPostStatus)}</span>
                        </div>
                        <p className="mt-2 text-sm font-semibold text-slate-600">{detail}</p>
                        {reviewState ? (
                          <p className={`mt-1 text-sm font-semibold ${reviewState.due ? "text-amber-800" : "text-emerald-700"}`}>
                            {reviewState.due
                              ? `Performance review due since ${formatCentralDateTime(new Date(reviewState.dueAt))}`
                              : `Next review due ${formatCentralDateTime(new Date(reviewState.dueAt))}`}
                          </p>
                        ) : null}
                        {brief && article.revisedAt ? <p className="mt-1 text-sm font-semibold text-lime-700">Revised {formatCentralDateTime(article.revisedAt)}</p> : null}
                        {candidate ? <p className="mt-2 max-w-3xl text-sm text-amber-900">{candidate.reason}</p> : null}
                        <p className="mt-1 text-sm text-slate-500">/{article.slug || "no-slug"}</p>
                        {article.facebookPostStatus === "FAILED" && article.facebookPostError ? <p className="mt-2 max-w-3xl text-sm font-semibold text-red-700">Facebook: {article.facebookPostError}</p> : null}
                      </div>
                      <div className="flex flex-wrap gap-3">
                        {briefRequest ? <CopyOpportunityBriefRequestButton request={briefRequest} /> : null}
                        {reviewState ? <Link href={`/admin/articles/${encodeURIComponent(article.externalId)}/performance-review`} className={`rounded-lg px-4 py-2 text-sm font-bold ${reviewState.due ? "bg-amber-500 text-white hover:bg-amber-400" : "border border-emerald-300 text-emerald-800 hover:border-emerald-500"}`}>Review Performance</Link> : null}
                        {article.facebookPostStatus === "POSTED" && article.facebookPostUrl ? <a href={article.facebookPostUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-blue-300 px-4 py-2 text-sm font-bold text-blue-700 hover:border-blue-500">Facebook</a> : null}
                        {article.slug && isPublished ? <Link href={`/blog/${article.slug}`} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 hover:border-lime-500">View</Link> : null}
                        <Link href={`/admin/articles/${encodeURIComponent(article.externalId)}`} className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-bold text-white hover:bg-lime-500 hover:text-slate-950">{brief && !completed ? "Open Rewrite" : isScheduled ? "Edit / Reschedule" : "Edit"}</Link>
                      </div>
                    </div>
                  );
                })}

                {unmatchedCalendarItems.map((item) => {
                  const brief = getArticleOpportunityBrief(item.slug);
                  const candidate = !brief ? getArticleOpportunityCandidate(item.slug) : null;
                  const hasStored = preparedPackageSet.has(item.slug);
                  const hasSource = Boolean(item.packageId);
                  const packageReady = hasStored || hasSource;
                  const planning = item.workType === "research" || item.workType === "measurement";
                  const recovery = Boolean(item.workType === "rewrite" && brief);
                  const newRequest = item.workType === "new-article" && brief
                    ? buildArticlePackageRequest({
                        calendarItem: {
                          publishDate: item.publishDate,
                          title: item.title,
                          slug: item.slug,
                          intent: item.intent,
                        },
                        publishedArticles,
                      })
                    : null;
                  const recoveryRequest = recovery && brief
                    ? buildArticleRecoveryPackageRequest({ calendarItem: item, brief, publishedArticles })
                    : null;
                  const briefRequest = candidate
                    ? buildOpportunityBriefRequest({ title: item.title, slug: item.slug, priority: candidate.priority, reason: candidate.reason })
                    : null;
                  const workflow = planning
                    ? item.workType === "measurement" ? "Measurement" : "Research Week"
                    : recovery
                      ? packageReady ? "Package Ready" : "Article Recovery Needed"
                      : brief
                        ? packageReady ? "Package Ready" : "Brief Approved"
                        : "Needs Opportunity Brief";
                  const workflowClass = planning
                    ? "bg-blue-100 text-blue-800"
                    : recovery
                      ? packageReady ? "bg-blue-100 text-blue-800" : "bg-violet-100 text-violet-800"
                      : brief
                        ? packageReady ? "bg-blue-100 text-blue-800" : "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-900";

                  return (
                    <div key={`planned-${item.slug}`} className="flex flex-col gap-4 bg-slate-50 p-6 md:flex-row md:items-start md:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-xl font-black text-slate-950">{item.title}</h3>
                          <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold uppercase tracking-wide text-slate-700">Planned</span>
                          <span className="rounded-full border border-blue-300 bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-blue-800">{item.decision}</span>
                          {brief ? <span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-800">Brief Approved · {brief.priority}</span> : null}
                          {recovery ? <span className="rounded-full border border-violet-300 bg-violet-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-violet-800">URL Evidence Preserved</span> : null}
                          <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${workflowClass}`}>{workflow}</span>
                        </div>
                        <p className="mt-2 text-sm font-semibold text-slate-600">Target week: {formatPlanDate(item.publishDate)}</p>
                        <p className="mt-2 max-w-3xl text-sm text-slate-700">{item.note}</p>
                        {recovery ? <p className="mt-2 max-w-3xl text-sm font-semibold text-violet-700">The approved brief preserves this historical URL, but no current Article record or recoverable source copy exists.</p> : null}
                        <p className="mt-1 text-sm text-slate-500">/{item.slug}</p>
                      </div>
                      <div className="flex w-full flex-col items-stretch gap-3 md:w-auto md:min-w-72 md:items-end">
                        {briefRequest ? <CopyOpportunityBriefRequestButton request={briefRequest} /> : null}
                        {recovery && brief ? (
                          <>
                            <CopyRecoveryPackageRequestButton request={recoveryRequest!} />
                            <CalendarPackageActions planSlug={item.slug} planTitle={item.title} hasStoredPackage={hasStored} hasSourcePackage={hasSource} sourcePackageId={item.packageId} />
                          </>
                        ) : item.workType === "new-article" && brief ? (
                          <>
                            {newRequest ? <CopyPackageRequestButton request={newRequest} /> : null}
                            <CalendarPackageActions planSlug={item.slug} planTitle={item.title} hasStoredPackage={hasStored} hasSourcePackage={hasSource} sourcePackageId={item.packageId} />
                          </>
                        ) : null}
                        {!planning && !brief && !candidate ? <p className="max-w-xs text-right text-sm font-semibold text-amber-800">Opportunity Brief required before package creation.</p> : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

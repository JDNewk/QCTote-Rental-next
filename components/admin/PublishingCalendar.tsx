import Link from "next/link";
import { editorialCalendar } from "@/config/editorialCalendar";
import { getArticleOpportunityBrief } from "@/config/articleOpportunityBriefs";
import { getArticleOpportunityCandidate } from "@/config/articleOpportunityCandidates";
import CalendarArticleActions from "@/components/admin/CalendarArticleActions";
import CalendarPackageActions from "@/components/admin/CalendarPackageActions";
import CopyPackageRequestButton from "@/components/admin/CopyPackageRequestButton";
import OpportunityBriefActions from "@/components/admin/OpportunityBriefActions";
import SearchEvidenceActions from "@/components/admin/SearchEvidenceActions";
import { buildArticlePackageRequest } from "@/lib/articlePackagePrompt";
import { buildStoredBriefArticlePackageRequest } from "@/lib/storedArticlePackagePrompt";
import { buildCalendarOpportunityBriefRequest } from "@/lib/opportunityBriefPrompt";
import { actionAllowsPackage } from "@/lib/opportunityBriefContract";
import { articleReviewState } from "@/lib/articlePerformanceReview";
import {
  listStoredOpportunityBriefs,
  type StoredOpportunityBrief,
} from "@/lib/opportunityBriefStore";
import { listStoredSearchEvidence } from "@/lib/searchEvidenceStore";
import type { SearchEvidenceSnapshot } from "@/lib/searchEvidenceSnapshot";

type FacebookPostStatus =
  | "NOT_REQUESTED"
  | "PENDING"
  | "POSTED"
  | "FAILED"
  | "REMOVED";

type CalendarArticle = {
  externalId: string;
  slug: string | null;
  publishedAt: Date | null;
  revisedAt: Date | null;
  lastReviewedAt: Date | null;
  facebookBlurb: string | null;
  facebookPostingEnabled: boolean;
  facebookPostStatus: FacebookPostStatus;
  facebookPostUrl: string | null;
  facebookPostError: string | null;
};

type PublishedArticleReference = { title: string; slug: string };
type PublishingCalendarProps = {
  articles: CalendarArticle[];
  storedPackageSlugs: string[];
  publishedArticles: PublishedArticleReference[];
};

function dateAtNoon(dateString: string) {
  return new Date(`${dateString}T12:00:00-06:00`);
}
function formatDate(dateString: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "America/Chicago",
  }).format(dateAtNoon(dateString));
}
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
function publicationBadgeClass(state: string) {
  if (state === "Published") return "bg-lime-100 text-lime-800";
  if (state === "Scheduled") return "bg-blue-100 text-blue-800";
  if (state === "Draft") return "bg-slate-200 text-slate-700";
  return "bg-slate-100 text-slate-600";
}
function growthBadgeClass(state: string) {
  if (state === "Completed") return "bg-lime-100 text-lime-800";
  if (state === "Package Ready") return "bg-blue-100 text-blue-800";
  if (state === "Needs Opportunity Brief" || state === "Brief Awaiting Approval") {
    return "bg-amber-100 text-amber-900";
  }
  return "bg-violet-100 text-violet-800";
}
function initialPhrases(title: string) {
  const clean = title.replace(/[?:,]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  const phrases = [clean];
  if (/pack first and last/.test(clean)) phrases.push("what to pack first", "what to pack last", "packing order");
  if (/size moving boxes/.test(clean)) phrases.push("moving box sizes", "what size moving boxes", "moving boxes size");
  return Array.from(new Set(phrases)).slice(0, 5);
}

export default async function PublishingCalendar({
  articles,
  storedPackageSlugs,
  publishedArticles,
}: PublishingCalendarProps) {
  const [storedBriefRows, evidenceRows] = await Promise.all([
    listStoredOpportunityBriefs(),
    listStoredSearchEvidence(),
  ]);
  const storedBriefBySlug = new Map<string, StoredOpportunityBrief>(
    storedBriefRows.map((row) => [row.planSlug, row]),
  );
  const evidenceBySlug = new Map<string, SearchEvidenceSnapshot>(
    evidenceRows.map((row) => [row.planSlug, row.snapshot]),
  );
  const articleBySlug = new Map(
    articles.filter((article) => article.slug).map((article) => [article.slug as string, article]),
  );
  const storedPackageSet = new Set(storedPackageSlugs);
  const now = new Date();

  return (
    <section className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 bg-slate-950 px-6 py-5 text-white">
        <p className="text-sm font-bold uppercase tracking-widest text-lime-400">Editorial and growth plan</p>
        <h2 className="mt-1 text-2xl font-black">Evidence-informed publishing calendar</h2>
        <p className="mt-2 text-sm text-slate-300">Opportunity Brief research, article production, publication, and six-month performance review are tracked as separate decisions.</p>
      </div>
      <div className="divide-y divide-slate-200">
        {editorialCalendar.map((item) => {
          const isResearchOnly = item.workType === "research" || item.workType === "measurement";
          const article = isResearchOnly ? undefined : articleBySlug.get(item.slug);
          const legacyBrief = isResearchOnly ? null : getArticleOpportunityBrief(item.slug);
          const storedBrief = isResearchOnly ? null : storedBriefBySlug.get(item.slug) ?? null;
          const approvedStoredBrief = storedBrief?.status === "APPROVED" ? storedBrief.brief : null;
          const approvedBrief = approvedStoredBrief ?? legacyBrief;
          const evidenceSnapshot = isResearchOnly ? null : evidenceBySlug.get(item.slug) ?? null;
          const opportunityCandidate = !isResearchOnly && !approvedBrief ? getArticleOpportunityCandidate(item.slug) : null;
          const publishedAt = article?.publishedAt ?? null;
          const hasStoredPackage = !isResearchOnly && storedPackageSet.has(item.slug);
          const hasSourcePackage = !isResearchOnly && Boolean(item.packageId);
          const hasPreparedPackage = hasStoredPackage || hasSourcePackage;
          const publicationState = article
            ? !publishedAt
              ? "Draft"
              : publishedAt > now
                ? "Scheduled"
                : "Published"
            : isResearchOnly
              ? "Research Week"
              : "Planned";
          const reviewState = article && publishedAt && publishedAt <= now
            ? articleReviewState({ publishedAt, lastReviewedAt: article.lastReviewedAt, now })
            : null;
          const briefState = storedBrief?.status === "LOADED"
            ? "Brief Awaiting Approval"
            : approvedBrief
              ? null
              : "Needs Opportunity Brief";
          const growthState = article
            ? item.workType === "rewrite" && approvedBrief
              ? article.revisedAt
                ? "Completed"
                : hasPreparedPackage
                  ? "Package Ready"
                  : "Rewrite Needed"
              : null
            : approvedBrief && hasPreparedPackage
              ? "Package Ready"
              : briefState;
          const storedActionAllowsPackage = approvedStoredBrief
            ? actionAllowsPackage(approvedStoredBrief.recommendedAction)
            : false;
          const canCreatePackage = Boolean(approvedBrief) && (storedActionAllowsPackage || Boolean(legacyBrief));
          const packageInput = {
            calendarItem: {
              publishDate: item.publishDate,
              title: item.title,
              slug: item.slug,
              intent: item.intent,
            },
            publishedArticles,
          };
          const packageRequest = !isResearchOnly && !article && canCreatePackage
            ? approvedStoredBrief
              ? buildStoredBriefArticlePackageRequest(packageInput, approvedStoredBrief)
              : buildArticlePackageRequest(packageInput)
            : null;
          const detail = publishedAt
            ? `${publicationState === "Scheduled" ? "Scheduled for" : "Published"} ${formatCentralDateTime(publishedAt)}`
            : article
              ? article.revisedAt && approvedBrief
                ? `Revision completed ${formatCentralDateTime(article.revisedAt)}`
                : "Draft exists in Article Editor"
              : isResearchOnly
                ? item.note
                : hasStoredPackage
                  ? "Prepared package stored in the database"
                  : item.note;
          const briefRequest = !isResearchOnly && !approvedBrief
            ? buildCalendarOpportunityBriefRequest(item, evidenceSnapshot)
            : "";

          return (
            <div key={`${item.publishDate}-${item.slug}`} className="grid gap-4 px-6 py-5 md:grid-cols-[170px_1fr_minmax(360px,auto)] md:items-start">
              <div>
                <p className="font-black text-slate-950">{formatDate(item.publishDate)}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-wide text-slate-500">{item.intent}</p>
                <p className="mt-2 text-xs font-bold uppercase tracking-wide text-blue-700">{item.decision}</p>
              </div>
              <div className="min-w-0">
                <p className="font-bold text-slate-950">{item.title}</p>
                <p className="mt-1 text-sm text-slate-600">{detail}</p>
                {reviewState ? (
                  <p className={`mt-2 text-sm font-semibold ${reviewState.due ? "text-amber-800" : "text-emerald-700"}`}>
                    {reviewState.due
                      ? `Performance review due since ${formatCentralDateTime(new Date(reviewState.dueAt))}`
                      : `Next performance review due ${formatCentralDateTime(new Date(reviewState.dueAt))}`}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-col items-stretch gap-3 md:items-end">
                <div className="flex flex-wrap gap-2 md:justify-end">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${publicationBadgeClass(publicationState)}`}>{publicationState}</span>
                  {approvedBrief ? (
                    <span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-800">Brief Approved · {approvedBrief.priority}</span>
                  ) : opportunityCandidate ? (
                    <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-900">Opportunity · {opportunityCandidate.priority}</span>
                  ) : null}
                  {evidenceSnapshot ? (
                    <span className="rounded-full border border-blue-300 bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-blue-800">Search Evidence Saved</span>
                  ) : null}
                  {reviewState ? (
                    <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${reviewState.due ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-800"}`}>
                      {reviewState.label}
                    </span>
                  ) : null}
                  {growthState ? (
                    <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${growthBadgeClass(growthState)}`}>{growthState}</span>
                  ) : null}
                </div>

                {article ? (
                  <div className="w-full space-y-3">
                    {reviewState ? (
                      <div className="flex md:justify-end">
                        <Link href={`/admin/articles/${encodeURIComponent(article.externalId)}/performance-review`} className={`rounded-lg px-4 py-2 text-center text-sm font-bold ${reviewState.due ? "bg-amber-500 text-white hover:bg-amber-400" : "border border-emerald-300 bg-white text-emerald-800 hover:border-emerald-500"}`}>
                          Review Performance
                        </Link>
                      </div>
                    ) : null}
                    <CalendarArticleActions
                      externalId={article.externalId}
                      publicationState={publicationState as "Draft" | "Scheduled" | "Published"}
                      facebookBlurb={article.facebookBlurb}
                      facebookPostingEnabled={article.facebookPostingEnabled}
                      facebookPostStatus={article.facebookPostStatus}
                      facebookPostUrl={article.facebookPostUrl}
                      facebookPostError={article.facebookPostError}
                    />
                  </div>
                ) : isResearchOnly ? null : storedBrief ? (
                  <div className="w-full space-y-3">
                    {storedBrief.status === "LOADED" ? (
                      <SearchEvidenceActions planSlug={item.slug} initialSnapshot={evidenceSnapshot} initialPhrases={initialPhrases(item.title)} />
                    ) : null}
                    <OpportunityBriefActions
                      planSlug={item.slug}
                      request={briefRequest}
                      evidenceSnapshot={evidenceSnapshot}
                      publishedArticles={publishedArticles}
                      initialStored={{ status: storedBrief.status, brief: storedBrief.brief }}
                    />
                    {storedBrief.status === "APPROVED" && canCreatePackage ? (
                      <>
                        {packageRequest ? <div className="flex md:justify-end"><CopyPackageRequestButton request={packageRequest} /></div> : null}
                        <CalendarPackageActions planSlug={item.slug} planTitle={item.title} hasStoredPackage={hasStoredPackage} hasSourcePackage={hasSourcePackage} sourcePackageId={item.packageId} />
                      </>
                    ) : storedBrief.status === "APPROVED" && !canCreatePackage ? (
                      <p className="max-w-sm text-right text-sm font-semibold text-slate-700">Approved recommendation: {approvedStoredBrief?.recommendedAction}. Article package creation is not authorized.</p>
                    ) : null}
                  </div>
                ) : !approvedBrief ? (
                  <div className="w-full space-y-3">
                    <SearchEvidenceActions planSlug={item.slug} initialSnapshot={evidenceSnapshot} initialPhrases={initialPhrases(item.title)} />
                    <OpportunityBriefActions planSlug={item.slug} request={briefRequest} evidenceSnapshot={evidenceSnapshot} publishedArticles={publishedArticles} initialStored={null} />
                  </div>
                ) : canCreatePackage ? (
                  <div className="w-full space-y-3">
                    {packageRequest ? <div className="flex md:justify-end"><CopyPackageRequestButton request={packageRequest} /></div> : null}
                    <CalendarPackageActions planSlug={item.slug} planTitle={item.title} hasStoredPackage={hasStoredPackage} hasSourcePackage={hasSourcePackage} sourcePackageId={item.packageId} />
                  </div>
                ) : (
                  <p className="max-w-sm text-right text-sm font-semibold text-slate-700">Approved recommendation: {approvedStoredBrief?.recommendedAction}. Article package creation is not authorized.</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

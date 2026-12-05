import type { EditorialCalendarItem } from "@/config/editorialCalendar";
import {
  OPPORTUNITY_BRIEF_RESEARCH_CONTEXT,
  formatOpportunityBriefContentInventory,
  type OpportunityBriefContentReference,
} from "@/config/opportunityBriefResearchContext";
import { formatOpportunityBrief, type OpportunityBrief } from "@/lib/opportunityBriefContract";
import { formatSearchEvidenceSnapshot, type SearchEvidenceSnapshot } from "@/lib/searchEvidenceSnapshot";

export type OpportunityBriefRevisionContext =
  | { kind: "calendar"; item: EditorialCalendarItem }
  | {
      kind: "existing-article";
      article: {
        title: string;
        slug: string;
        subtitle: string;
        metaTitle: string;
        metaDescription: string;
        contentHtml: string;
      };
    };

function formatRevisionContext(context: OpportunityBriefRevisionContext) {
  if (context.kind === "calendar") {
    return `PLANNED OPPORTUNITY
Title: ${context.item.title}
Exact working slug: ${context.item.slug}
Target week: ${context.item.publishDate}
Preliminary decision: ${context.item.decision}
Editorial intent: ${context.item.intent}
Why this topic was selected: ${context.item.note}`;
  }
  return `EXISTING ARTICLE
Title: ${context.article.title}
Exact existing slug: ${context.article.slug}
Subtitle: ${context.article.subtitle || "Not supplied"}
SEO title: ${context.article.metaTitle || "Not supplied"}
Meta description: ${context.article.metaDescription || "Not supplied"}
CURRENT ARTICLE HTML
${context.article.contentHtml || "No article body was supplied."}`;
}
function revisionSlug(context: OpportunityBriefRevisionContext) {
  return context.kind === "calendar" ? context.item.slug : context.article.slug;
}
export function buildOpportunityBriefRevisionRequest(input: {
  context: OpportunityBriefRevisionContext;
  brief: OpportunityBrief;
  reviewNotes: string;
  evidenceSnapshot?: SearchEvidenceSnapshot | null;
  publishedArticles?: OpportunityBriefContentReference[];
}) {
  const evidence = input.evidenceSnapshot
    ? formatSearchEvidenceSnapshot(input.evidenceSnapshot)
    : "No saved Search Console evidence snapshot is available for this opportunity.";
  const slug = revisionSlug(input.context);
  return `QC TOTE RENTAL OPPORTUNITY BRIEF REVISION REQUEST
This request is self-contained for Opportunity Brief research. Do not require a Project Core or Code Snapshot attachment. Use the durable research context, applicable planning or existing-article context, current loaded brief, human review notes, Admin-supplied Search Console evidence, and current published-content inventory supplied below.
${OPPORTUNITY_BRIEF_RESEARCH_CONTEXT}
${formatRevisionContext(input.context)}
CURRENT PUBLISHED ARTICLE INVENTORY
${formatOpportunityBriefContentInventory(input.publishedArticles ?? [])}
REVIEW NOTES / REQUIRED CHANGES
${input.reviewNotes.trim()}
CURRENT LOADED BRIEF
${formatOpportunityBrief(input.brief)}
ADMIN-SUPPLIED SEARCH CONSOLE EVIDENCE
${evidence}
Use the saved snapshot to correct or strengthen the Search Console evidence in the revised brief. Preserve its metrics, property, tested phrases, and date range exactly. A zero-row result is valid observed evidence and must not be replaced by invented support. Do not treat Search Analytics snapshots as complete exports.
EXTERNAL-RESOURCE REVISION RULES
- Research may discover new organizations and exact URLs; it is not restricted to previously proposed or approved sources.
- Every proposedExternalResources entry must identify the organization, URL-matching domain, exact absolute URL, resource name, purpose, applicability/cautions, verified date, verificationStatus "verified", and verification notes confirming that the exact destination reached the intended current content.
- Organization reputation alone is not URL verification. Do not preserve or propose a dead, inaccessible, unrelated, or mismatched URL as verified.
- Proposed resources are not approved by the researcher. Human source and resource decisions occur later in Admin.
- Zero proposed resources is valid.
REQUIRED EVIDENCE MODEL
- Distinguish exact-URL evidence from topic/query Search Console evidence.
- Use null, not zero, for exact-URL metrics that were not measured.
- For a proposed new URL, exactUrlEvidence.status should normally be "not-applicable". For an existing article URL, evaluate the exact URL and use "available" or "unavailable" as supported by the evidence.
- Use the ADMIN-SUPPLIED SEARCH CONSOLE EVIDENCE above when present, preserving its metrics and date range exactly.
- Review current search-result intent/competition where useful and distinguish those observations from Search Console evidence.
- Preserve Google Trends evidence when used. If Trends was not material or unavailable, state that explicitly with a finding. Do not represent Trends as raw search volume.
- Evaluate overlap against the current published inventory and durable page-job rules supplied above.
- Follow all durable business, claim, link, resource, and human-approval guardrails supplied above.
- Do not invent metrics, sources, URLs, claims, business facts, Search Console rows, or Google Trends findings.
DELIVERABLE
Create and attach a replacement downloadable JSON file named ${slug}-opportunity-brief.json. The replacement and its proposed resources remain unapproved until loaded and reviewed again in Admin.
Return valid Opportunity Brief JSON version 1 using the same structure required by the original research request, including proposedExternalResources rather than approvedExternalResources. Preserve the exact slug: ${slug}.`;
}

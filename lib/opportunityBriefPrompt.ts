import type { EditorialCalendarItem } from "@/config/editorialCalendar";
import {
  OPPORTUNITY_BRIEF_RESEARCH_CONTEXT,
  formatOpportunityBriefContentInventory,
  type OpportunityBriefContentReference,
} from "@/config/opportunityBriefResearchContext";
import {
  formatSearchEvidenceSnapshot,
  type SearchEvidenceSnapshot,
} from "@/lib/searchEvidenceSnapshot";

export function buildCalendarOpportunityBriefRequest(
  item: EditorialCalendarItem,
  evidenceSnapshot: SearchEvidenceSnapshot | null = null,
  publishedArticles: OpportunityBriefContentReference[] = [],
) {
  const evidence = evidenceSnapshot
    ? formatSearchEvidenceSnapshot(evidenceSnapshot)
    : "No Admin-supplied Search Console evidence snapshot is currently saved for this opportunity.";

  return `QC TOTE RENTAL OPPORTUNITY BRIEF RESEARCH REQUEST

This request is self-contained for Opportunity Brief research. Do not require a Project Core or Code Snapshot attachment. Use the durable research context, planning context, evidence, and current published-content inventory supplied below as the authoritative context for this research task.

${OPPORTUNITY_BRIEF_RESEARCH_CONTEXT}

PLANNED OPPORTUNITY
Title: ${item.title}
Exact working slug: ${item.slug}
Target week: ${item.publishDate}
Preliminary decision: ${item.decision}
Editorial intent: ${item.intent}
Why this topic was selected: ${item.note}

CURRENT PUBLISHED ARTICLE INVENTORY
${formatOpportunityBriefContentInventory(publishedArticles)}

ADMIN-SUPPLIED SEARCH CONSOLE EVIDENCE
${evidence}

This topic already earned a place in the evidence-informed editorial calendar through broader research and applicability review. The Opportunity Brief is the article-specific decision gate. Do not create an Article Package or article yet.

RESEARCH GOAL
Determine whether this opportunity should be created as planned, rewritten, reframed, recovered at an evidence-backed URL, consolidated, deferred, monitored, or rejected. Clearly distinguish observed evidence from recommendations.

EXTERNAL-RESOURCE DISCOVERY AND VERIFICATION
- Opportunity Brief research may discover new external sources and is not limited to organizations or URLs approved previously.
- Research proposes resources; it does not approve an organization or an exact URL. Human decisions occur later in Admin.
- For every proposed reader-facing resource, provide the publishing organization, exact absolute URL, resource/page name, intended reader purpose, applicability or cautions, verification date, and verification notes confirming that the exact URL reached the intended current content.
- Organization reputation alone does not validate a URL. A dead, redirected-to-unrelated-content, inaccessible, or mismatched URL must not be proposed as verified.
- Approval of an organization never approves all URLs on its domain. Approval of a resource applies only to the exact URL and stated purpose.
- An empty proposedExternalResources array is valid when no outside resource materially improves the article.

EVIDENCE REQUIREMENTS
- Distinguish exact-URL evidence from topic/query evidence.
- If the exact URL already exists, report measured exact-URL Search Console metrics. If no exact URL exists, use status "not-applicable" and null metrics. Never use zeroes to represent missing evidence.
- Use the ADMIN-SUPPLIED SEARCH CONSOLE EVIDENCE exactly as supplied. Preserve its property, date range, tested phrases, rows, and limitations. Do not invent support where the snapshot returned no matching rows.
- Review current search-result intent and competing page types where useful.
- Review Google Trends when it materially clarifies demand, seasonality, terminology, or direction. Record the date range, geography, terms, and findings, or explicitly state why Trends was not material or not available. Do not report Trends as raw search volume.
- Evaluate overlap with the supplied published inventory, known service pages, and planned content described in the durable context.
- Evaluate business relevance without forcing a sales angle.
- Do not invent URLs, claims, metrics, business facts, Search Console rows, or Google Trends findings.

DELIVERABLE
Create and attach a downloadable JSON file named ${item.slug}-opportunity-brief.json. Do not return the completed brief only as chat text. Return valid JSON only, using this structure:
{
  "version": 1,
  "slug": "${item.slug}",
  "researchDate": "YYYY-MM-DD",
  "recommendedAction": "Create new article | Rewrite existing article | Reframe existing article | Recover evidence-backed URL | Consolidate | Defer | Monitor | No article recommended",
  "priority": "High | Medium | Low",
  "primarySearchIntent": "...",
  "businessRelevance": "...",
  "exactUrlEvidence": { "status": "available | not-applicable | unavailable", "url": "", "source": "", "dateRange": "", "impressions": null, "clicks": null, "averagePosition": null, "notes": "..." },
  "searchConsoleEvidence": { "status": "available | not-available", "source": "", "dateRange": "", "observedQueries": [], "relevantPages": [], "findings": [] },
  "googleTrendsEvidence": { "status": "used | not-material | not-available", "dateRange": "", "geography": "", "terms": [], "findings": [] },
  "searchLandscape": [],
  "contentGaps": [],
  "recommendedAngle": "...",
  "importantSubIntents": [],
  "serviceMismatchCautions": [],
  "internalLinkOpportunities": [],
  "proposedExternalResources": [
    { "organization": "...", "domain": "example.gov", "resource": "Exact page or resource name", "url": "https://example.gov/exact-resource", "purpose": "Specific reader-facing purpose", "applicabilityCautions": "Scope or limitations; use 'None identified' when appropriate", "verifiedDate": "YYYY-MM-DD", "verificationStatus": "verified", "verificationNotes": "Confirmed that the exact URL reached the intended current content and supports the stated purpose" }
  ],
  "measurementPlan": [],
  "generationGuardrails": []
}

REQUIREMENTS
- Preserve the exact working slug in the JSON.
- Use null, not zero, when an exact-URL metric was not measured.
- Treat the Admin-supplied Search Console snapshot as observed project evidence, including a valid zero-row result.
- The brief and every proposed resource remain unapproved merely because they were generated. Human approval occurs later in the Admin workflow.`;
}

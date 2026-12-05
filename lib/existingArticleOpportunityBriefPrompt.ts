import {
  OPPORTUNITY_BRIEF_RESEARCH_CONTEXT,
  formatOpportunityBriefContentInventory,
  type OpportunityBriefContentReference,
} from "@/config/opportunityBriefResearchContext";
import {
  formatSearchEvidenceSnapshot,
  type SearchEvidenceSnapshot,
} from "@/lib/searchEvidenceSnapshot";

type ExistingArticleResearchInput = {
  title: string;
  slug: string;
  subtitle: string;
  metaTitle: string;
  metaDescription: string;
  contentHtml: string;
};

export function buildExistingArticleOpportunityBriefRequest(
  article: ExistingArticleResearchInput,
  evidenceSnapshot: SearchEvidenceSnapshot | null = null,
  publishedArticles: OpportunityBriefContentReference[] = [],
) {
  const evidence = evidenceSnapshot
    ? formatSearchEvidenceSnapshot(evidenceSnapshot)
    : "No Admin-supplied Search Console evidence snapshot is currently saved for this article.";

  return `QC TOTE RENTAL EXISTING-ARTICLE OPPORTUNITY BRIEF RESEARCH REQUEST

This request is self-contained. Use the durable research context, the current article, the published-content inventory, and the saved evidence below as the authoritative project context for this research task.

${OPPORTUNITY_BRIEF_RESEARCH_CONTEXT}

EXISTING ARTICLE
Title: ${article.title}
Exact existing slug: ${article.slug}
Subtitle: ${article.subtitle || "Not supplied"}
SEO title: ${article.metaTitle || "Not supplied"}
Meta description: ${article.metaDescription || "Not supplied"}

CURRENT ARTICLE HTML
${article.contentHtml || "No article body was supplied."}

CURRENT PUBLISHED ARTICLE INVENTORY
${formatOpportunityBriefContentInventory(publishedArticles)}

ADMIN-SUPPLIED SEARCH CONSOLE EVIDENCE
${evidence}

RESEARCH GOAL
Evaluate this existing article from scratch. Determine whether it should be rewritten, reframed, consolidated, deferred, monitored, or left without a replacement recommendation. Do not write the replacement article yet.

EXTERNAL-RESOURCE DISCOVERY AND VERIFICATION
- Opportunity Brief research may discover new external sources and is not limited to organizations or URLs approved previously.
- Research proposes resources; it does not approve an organization or an exact URL. Human decisions occur later in Admin.
- For every proposed reader-facing resource, provide the publishing organization, exact absolute URL, resource/page name, intended reader purpose, applicability or cautions, verification date, and verification notes confirming that the exact URL reached the intended current content.
- Organization reputation alone does not validate a URL. A dead, redirected-to-unrelated-content, inaccessible, or mismatched URL must not be proposed as verified.
- Approval of an organization never approves all URLs on its domain. Approval of a resource applies only to the exact URL and stated purpose.
- An empty proposedExternalResources array is valid when no outside resource materially improves the article.

REQUIREMENTS
- Preserve the exact existing slug: ${article.slug}
- Evaluate the current article critically rather than assuming it should be preserved.
- Distinguish exact-URL evidence from topic/query evidence.
- Use the Admin-supplied Search Console evidence exactly as supplied, including a valid zero-row result.
- Review current search intent, competing page types, content gaps, overlap, and business relevance.
- For a location-specific article, research current authoritative local sources and integrate substantive local usefulness into the recommendation.
- Do not invent or infer URLs.
- Do not create an Article Package or replacement article yet.

DELIVERABLE
Create and attach a downloadable JSON file named ${article.slug}-opportunity-brief.json. Return valid JSON only, using this structure:
{
  "version": 1,
  "slug": "${article.slug}",
  "researchDate": "YYYY-MM-DD",
  "recommendedAction": "Rewrite existing article | Reframe existing article | Consolidate | Defer | Monitor | No article recommended",
  "priority": "High | Medium | Low",
  "primarySearchIntent": "...",
  "businessRelevance": "...",
  "exactUrlEvidence": {
    "status": "available | unavailable",
    "url": "/blog/${article.slug}",
    "source": "",
    "dateRange": "",
    "impressions": null,
    "clicks": null,
    "averagePosition": null,
    "notes": "..."
  },
  "searchConsoleEvidence": {
    "status": "available | not-available",
    "source": "",
    "dateRange": "",
    "observedQueries": [],
    "relevantPages": [],
    "findings": []
  },
  "googleTrendsEvidence": {
    "status": "used | not-material | not-available",
    "dateRange": "",
    "geography": "",
    "terms": [],
    "findings": []
  },
  "searchLandscape": [],
  "contentGaps": [],
  "recommendedAngle": "...",
  "importantSubIntents": [],
  "serviceMismatchCautions": [],
  "internalLinkOpportunities": [],
  "proposedExternalResources": [
    {
      "organization": "...",
      "domain": "example.gov",
      "resource": "Exact page or resource name",
      "url": "https://example.gov/exact-resource",
      "purpose": "Specific reader-facing purpose in this article",
      "applicabilityCautions": "Scope, locality, or other limitations; use 'None identified' when appropriate",
      "verifiedDate": "YYYY-MM-DD",
      "verificationStatus": "verified",
      "verificationNotes": "Confirmed that the exact URL reached the intended current content and supports the stated purpose"
    }
  ],
  "measurementPlan": [],
  "generationGuardrails": []
}

The brief and every proposed resource remain unapproved merely because they were generated. Human approval occurs later in the Admin workflow.`;
}

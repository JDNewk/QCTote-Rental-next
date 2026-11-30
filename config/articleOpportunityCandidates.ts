export type OpportunityPriority = "High" | "Medium" | "Low";

export type ArticleOpportunityCandidate = {
  slug: string;
  priority: OpportunityPriority;
  reason: string;
};

// Add an entry here only after growth analysis identifies an existing article
// that is worth deeper research but does not yet have an approved Opportunity Brief.
// Once an approved exact-slug brief is added to articleOpportunityBriefs.ts,
// that brief becomes authoritative and the candidate no longer drives the UI.
export const articleOpportunityCandidates: Record<string, ArticleOpportunityCandidate> = {};

export function getArticleOpportunityCandidate(slug: string) {
  return articleOpportunityCandidates[slug] ?? null;
}

export function buildOpportunityBriefRequest(input: {
  title: string;
  slug: string;
  priority: OpportunityPriority;
  reason: string;
}) {
  return `QC TOTE RENTAL OPPORTUNITY BRIEF RESEARCH REQUEST

Use the attached QC Tote Rental Project Core as authoritative durable context and the latest Code Snapshot as authoritative current implementation. Do not rely on older implementation assumptions.

Research and prepare an Opportunity Brief for this EXISTING article. Do not rewrite the article yet and do not create an Article Package yet.

ARTICLE
Title: ${input.title}
Slug: ${input.slug}
Opportunity priority: ${input.priority}
Why this article was selected: ${input.reason}

RESEARCH GOAL
Determine whether this existing page should be rewritten, reframed, consolidated, monitored, left unchanged, or handled another way based on evidence and QC Tote Rental business relevance.

RESEARCH REQUIREMENTS
- Review the current article and its page job.
- Review relevant Google Search Console evidence for the exact page and its observed queries when available.
- Review Google Trends when it can materially clarify demand, seasonality, terminology, or direction.
- Review current search-result intent and competing page types where useful.
- Evaluate overlap with existing QC Tote Rental articles, service pages, city pages, and planned content.
- Evaluate business relevance and whether the topic can naturally support QC Tote Rental without forcing a sales angle.
- Identify content gaps, useful sub-intents, internal-link opportunities, service-mismatch cautions, and measurement needs.
- Verify any external reader resources before approving them. Do not invent URLs.
- Preserve the existing slug unless the evidence establishes a compelling reason to recommend otherwise. Do not change the slug as part of this research request.

DELIVERABLE
Return an evidence-informed Opportunity Brief for human review. It should include:
1. Status recommendation
2. Research date
3. Recommended action
4. Priority
5. Primary search intent
6. Business relevance
7. Search evidence and baseline
8. Current search landscape
9. Content gaps
10. Recommended angle
11. Important sub-intents
12. Service-mismatch cautions
13. Internal-link opportunities
14. Approved external resources, if any
15. Measurement plan
16. Generation guardrails

Clearly distinguish observed evidence from recommendations. Do not treat the brief as approved until I explicitly approve it.`;
}

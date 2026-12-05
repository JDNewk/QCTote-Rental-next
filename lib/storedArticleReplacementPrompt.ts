import {
  buildArticleReplacementRequest,
  type PublishedArticleForReplacement,
  type ReplacementArticleSnapshot,
} from "@/lib/articleReplacementPrompt";
import {
  formatOpportunityBrief,
  type OpportunityBrief,
  type OpportunityBriefApprovedExternalResource,
} from "@/lib/opportunityBriefContract";

type StoredBriefReplacementInput = {
  article: ReplacementArticleSnapshot;
  publishedArticles: PublishedArticleForReplacement[];
  brief: OpportunityBrief;
  approvedExternalResources: OpportunityBriefApprovedExternalResource[];
};

function formatApprovedExternalResources(
  resources: OpportunityBriefApprovedExternalResource[],
) {
  if (!resources.length) {
    return "- No approved external resources are available for this article. Do not include any external URL in contentHtml.";
  }

  return resources
    .map(
      (resource) =>
        `- ${resource.organization}: ${resource.resource} | ${resource.url} | Purpose: ${resource.purpose}`,
    )
    .join("\n");
}

export function buildStoredBriefReplacementRequest({
  article,
  publishedArticles,
  brief,
  approvedExternalResources,
}: StoredBriefReplacementInput) {
  const base = buildArticleReplacementRequest({ article, publishedArticles });
  const baseApprovedResources =
    "\n\nAPPROVED EXTERNAL RESOURCES\n- No approved external resources are available for this article. Do not include any external URL in contentHtml.";
  const approvedResources = `\n\nAPPROVED EXTERNAL RESOURCES\n${formatApprovedExternalResources(approvedExternalResources)}`;
  const baseWithApprovedResources = base.includes(baseApprovedResources)
    ? base.replace(baseApprovedResources, approvedResources)
    : `${base}${approvedResources}`;
  const approvedResearch = `\n\n${formatOpportunityBrief(brief, approvedExternalResources)}\n\nUse this approved brief as planning context. Do not copy competitor wording, publish Search Console metrics, or turn research notes into unsupported article claims. APPROVED EXTERNAL RESOURCES is the complete external-URL allowlist for this article. Use only exact allowlisted URLs, and only when they naturally help the reader.`;

  return `${baseWithApprovedResources}${approvedResearch}`;
}

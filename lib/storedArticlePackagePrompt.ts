import { buildArticlePackageRequest, type PackagePromptInput } from "@/lib/articlePackagePrompt";
import { formatOpportunityBrief, type OpportunityBrief } from "@/lib/opportunityBriefContract";

export function buildStoredBriefArticlePackageRequest(
  input: Omit<PackagePromptInput, "approvedBrief">,
  brief: OpportunityBrief,
) {
  const base = buildArticlePackageRequest(input);
  const fallback = "\n\nAPPROVED EXTERNAL RESOURCES\n- No external resources are approved for this article. Do not include external links in contentHtml.";
  const approval = `\n\n${formatOpportunityBrief(brief)}\n\nUse this approved brief as planning context. Do not copy competitor wording, publish Search Console metrics, or turn research notes into unsupported article claims. APPROVED EXTERNAL RESOURCES is the complete external-URL allowlist for this article. Use only exact allowlisted URLs, and only when they naturally help the reader.`;
  return base.includes(fallback) ? base.replace(fallback, approval) : `${base}${approval}`;
}

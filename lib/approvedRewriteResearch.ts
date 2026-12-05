import { getArticleOpportunityBrief } from "@/config/articleOpportunityBriefs";
import { actionAllowsPackage, type OpportunityBrief } from "@/lib/opportunityBriefContract";
import { getStoredOpportunityBrief } from "@/lib/opportunityBriefStore";

export type ApprovedRewriteResearch =
  | { source: "stored"; brief: OpportunityBrief }
  | { source: "legacy"; brief: NonNullable<ReturnType<typeof getArticleOpportunityBrief>> };

export async function getApprovedRewriteResearch(slug: string): Promise<ApprovedRewriteResearch | null> {
  const stored = await getStoredOpportunityBrief(slug);
  if (stored?.status === "APPROVED" && actionAllowsPackage(stored.brief.recommendedAction)) {
    return { source: "stored", brief: stored.brief };
  }

  const legacy = getArticleOpportunityBrief(slug);
  return legacy ? { source: "legacy", brief: legacy } : null;
}

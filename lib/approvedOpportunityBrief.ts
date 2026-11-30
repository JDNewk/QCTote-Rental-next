import { getArticleOpportunityBrief } from "@/config/articleOpportunityBriefs";
import { getStoredOpportunityBrief } from "@/lib/opportunityBriefStore";

export type ApprovedOpportunityBriefView = {
  source: "stored" | "legacy";
  slug: string;
  priority: "High" | "Medium" | "Low";
  primarySearchIntent: string;
  recommendedAngle: string;
  contentGaps: string[];
  importantSubIntents: string[];
  serviceMismatchCautions: string[];
  approvedExternalUrls: string[];
};

export async function getApprovedOpportunityBriefView(
  slug: string,
): Promise<ApprovedOpportunityBriefView | null> {
  const stored = await getStoredOpportunityBrief(slug);

  if (stored?.status === "APPROVED") {
    return {
      source: "stored",
      slug,
      priority: stored.brief.priority,
      primarySearchIntent: stored.brief.primarySearchIntent,
      recommendedAngle: stored.brief.recommendedAngle,
      contentGaps: stored.brief.contentGaps,
      importantSubIntents: stored.brief.importantSubIntents,
      serviceMismatchCautions: stored.brief.serviceMismatchCautions,
      approvedExternalUrls: stored.brief.approvedExternalResources.map(
        (resource) => resource.url,
      ),
    };
  }

  const legacy = getArticleOpportunityBrief(slug);
  if (!legacy) return null;

  return {
    source: "legacy",
    slug,
    priority: legacy.priority,
    primarySearchIntent: legacy.primarySearchIntent,
    recommendedAngle: legacy.recommendedAngle,
    contentGaps: legacy.contentGaps,
    importantSubIntents: legacy.importantSubIntents,
    serviceMismatchCautions: legacy.serviceMismatchCautions,
    approvedExternalUrls: legacy.approvedExternalResources.map(
      (resource) => resource.url,
    ),
  };
}

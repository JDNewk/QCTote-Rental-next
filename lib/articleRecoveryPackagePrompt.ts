import type { EditorialCalendarItem } from "@/config/editorialCalendar";
import type { ArticleOpportunityBrief } from "@/config/articleOpportunityBriefs";
import { formatArticleOpportunityBrief } from "@/config/articleOpportunityBriefs";
import { buildArticlePackageRequest } from "@/lib/articlePackagePrompt";

type PublishedArticleReference = { title: string; slug: string };

export function buildArticleRecoveryPackageRequest(input: {
  calendarItem: EditorialCalendarItem;
  brief: ArticleOpportunityBrief;
  publishedArticles: PublishedArticleReference[];
}) {
  const standardRequest = buildArticlePackageRequest({
    calendarItem: {
      publishDate: input.calendarItem.publishDate,
      title: input.calendarItem.title,
      slug: input.calendarItem.slug,
      intent: input.calendarItem.intent,
    },
    publishedArticles: input.publishedArticles,
  });

  return `QC TOTE RENTAL EVIDENCE-BACKED URL RECOVERY PACKAGE REQUEST

Use the attached QC Tote Rental Project Core as authoritative durable context and the latest Code Snapshot as authoritative current implementation. Do not rely on older implementation assumptions.

RECOVERY CONTEXT
This is not a request for a new URL and it is not a normal rewrite of a surviving Article record. Search Console evidence and an approved Opportunity Brief preserve the historical URL, but no current Article database record or recoverable source article survives for this exact slug.

Create a complete Article Package v3 that recreates the page as a draft at the exact preserved slug. Use the approved Opportunity Brief as the research authority. Do not claim to have reviewed missing source copy. Do not change the slug. Do not publish the article.

Title: ${input.calendarItem.title}
Exact preserved slug: ${input.calendarItem.slug}
Planned decision: ${input.calendarItem.decision}
Target week: ${input.calendarItem.publishDate}
Planning note: ${input.calendarItem.note}

${formatArticleOpportunityBrief(input.brief)}

IMPLEMENTATION REQUIREMENTS
- Produce a valid Article Package v3 compatible with the existing QC Tote Rental prepared-package workflow.
- Preserve the exact slug: ${input.calendarItem.slug}
- Treat the package as recovery of an evidence-backed historical URL.
- Create draft-ready content only. Publication remains a separate human decision.
- Follow the approved brief, Article AI Standards, current business rules, internal-link validation, and image requirements.
- Do not invent missing historical article text or imply that unavailable source copy was reviewed.

The standard package instructions below still apply except where the recovery instructions above are more specific.

${standardRequest}`;
}

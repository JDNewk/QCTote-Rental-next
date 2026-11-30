export const OPPORTUNITY_BRIEF_RESEARCH_CONTEXT = `
QC TOTE RENTAL DURABLE RESEARCH CONTEXT

BUSINESS AND CUSTOMER FIT
- QC Tote Rental serves movers in the Illinois and Iowa Quad Cities and surrounding communities with reusable 27-gallon plastic moving totes / reusable plastic moving boxes.
- The core customer workflow is a temporary rental: totes are delivered ready to pack, the customer packs, moves, and unpacks during the rental period, and QC Tote Rental picks up the empty totes.
- Standard tote packages use a two-week rental period. Reservation submissions are requests until availability is confirmed.
- Use "moving boxes" naturally for the customer need while accurately describing QC Tote Rental's product as reusable plastic moving boxes or moving totes.
- Supported use cases include moving, decluttering, home renovations, garage projects, college moves, downsizing, home staging, and temporary organization/storage use. Do not turn these into separate business offerings unless established business facts support that.

CLAIM GUARDRAILS
- Do not invent statistics, testimonials, customer counts, savings, comparative cost claims, environmental claims, safety claims, performance claims, policies, local rules, fees, schedules, or service facts.
- Do not claim reusable totes are cheaper than cardboard without authoritative current evidence.
- Do not imply QC Tote Rental provides moving labor, self-storage units, portable storage containers, long-term storage service, or other services not established by the business context.
- Do not treat every household item as suitable for a standard tote; specialty, fragile, oversized, hazardous, or mover-restricted items may require different handling.

GROWTH-RESEARCH METHOD
- Topic selection is a research decision, not an automatic writing decision.
- Use multiple evidence layers when practical: Search Console query/page evidence, Google Trends when materially useful, current search-result intent, business relevance and service fit, existing/planned content overlap, and customer-decision gaps.
- Search visibility earns investigation, not an automatic article.
- Valid research outcomes include: create a new article, rewrite an existing article, reframe an existing article, recover an evidence-backed URL, consolidate, defer, monitor, or recommend no article.
- The Publishing Calendar is a research-informed planning queue, not an unquestioned production obligation. A preliminary calendar decision may change after Opportunity Brief research.
- Preserve open research/refresh work rather than forcing publication solely to fill a date.

CONTENT ARCHITECTURE AND OVERLAP
- Every page should have a distinct job. Avoid substantial duplication and keyword-page proliferation.
- Prefer improving a useful existing page before creating an overlapping new page.
- Established page-job distinctions include: boxes-vs-totes = container-choice decision; rental-fit = whether the rental model fits the move; packing-order = what to pack first and last in one sequencing resource; first-night = immediate-access essentials; kitchen = whole-room packing sequence; fragile-kitchen = specialized breakable kitchen items.
- Prefer the correct page type over automatically creating an article; research may support a service-page, city-page, section, FAQ, consolidation, defer, monitor, or no-action outcome instead.

OPPORTUNITY BRIEF RULES
- The Opportunity Brief is planning context, not article copy or proof of a factual claim.
- Clearly separate observed evidence from recommendations.
- Preserve exact established slugs for existing/recovery URLs unless a separate deliberate URL-migration decision is made.
- Search Console and Google Trends metrics are research inputs and must not be turned into reader-facing article claims merely because they appear in the brief.
- Human approval is required before a loaded Opportunity Brief becomes authoritative for production.
- AI generation does not authorize publication or distribution.

LINK AND RESOURCE RULES
- Approved fixed QC Tote Rental routes are /, /moving-boxes, /pricing, /service-area, and /reserve.
- Never infer or manufacture a blog slug. Use only exact slugs supplied in the current published-article inventory.
- Reader-facing external resources must be approved during research. Approval requires an appropriate authority, an exact working destination, strong match to the reader need, accurate applicability, and a reasonably durable destination.
- A reputable but tangential source is not enough. No external link is preferable to a weak or mismatched link.
- Approved external URLs form an allowlist. Later article generation must not invent, infer, modify, replace, or substitute another external URL.

RESEARCH QUALITY
- Serve the mover first. Useful information and factual credibility take priority over aggressive promotion.
- Let SEO guide discoverability without taking over the voice.
- Use customer language naturally; broad "moving boxes" terminology may be more discoverable than tote-specific terminology, but use product terms accurately.
- Google Trends is directional, not raw search volume, and must not be represented as a count of searches.
- Search Analytics snapshots are evidence snapshots, not guaranteed complete exports.
- Preserve baselines and refine continuously rather than waiting for perfect certainty before making evidence-supported improvements.
`.trim();

export type OpportunityBriefContentReference = {
  title: string;
  slug: string;
};

export function formatOpportunityBriefContentInventory(
  articles: OpportunityBriefContentReference[],
) {
  return articles.length
    ? articles.map((article) => `- ${article.title}\n  slug: ${article.slug}`).join("\n")
    : "- No published blog articles are currently available in the supplied inventory.";
}

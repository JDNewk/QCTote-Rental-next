export type ApprovedExternalResource = {
  organization: string;
  resource: string;
  url: string;
  purpose: string;
  verifiedDate: string;
  status: "approved";
};

export type ArticleOpportunityBrief = {
  slug: string;
  status: "approved";
  researchDate: string;
  recommendedAction: "Create new article" | "Generate improved article package for existing planned URL";
  priority: "High" | "Medium" | "Low";
  primarySearchIntent: string;
  businessRelevance: string;
  searchEvidence: {
    source: string;
    dateRange: string;
    existingUrl: string;
    impressions: number;
    clicks: number;
    averagePosition: number;
    observedQueries: string[];
  };
  searchLandscape: string[];
  contentGaps: string[];
  recommendedAngle: string;
  importantSubIntents: string[];
  serviceMismatchCautions: string[];
  internalLinkOpportunities: string[];
  approvedExternalResources: ApprovedExternalResource[];
  measurementPlan: string[];
  generationGuardrails: string[];
};

export const articleOpportunityBriefs: Record<string, ArticleOpportunityBrief> = {
  "how-to-pack-books-for-moving": {
    slug: "how-to-pack-books-for-moving",
    status: "approved",
    researchDate: "2026-11-27",
    recommendedAction: "Generate improved article package for existing planned URL",
    priority: "High",
    primarySearchIntent:
      "Help someone pack books for a move without damaging the books or making containers unreasonably difficult to handle.",
    businessRelevance:
      "The topic is directly relevant to household packing and creates a natural, neutral opportunity to explain when sturdy cardboard boxes, reusable moving totes, or a mixed approach may fit the move.",
    searchEvidence: {
      source: "Google Search Console export reviewed for QC Tote Rental",
      dateRange: "Last 3 months export; preserve the export itself as the measurement source",
      existingUrl: "/blog/how-to-pack-books-for-moving",
      impressions: 136,
      clicks: 0,
      averagePosition: 40.01,
      observedQueries: [
        "how to pack books for moving",
        "how to pack books",
        "best way to pack books for moving",
        "how to pack heavy books for moving",
        "how to pack books to move",
      ],
    },
    searchLandscape: [
      "Current results commonly cover sorting books, choosing small sturdy containers, reinforcing cardboard boxes, grouping books, filling gaps, labeling, loading, and moisture or storage concerns.",
      "The visible result set includes established home-improvement publishers, moving and storage companies, moving marketplaces, and retailers, so a generic longer guide would not be a meaningful distinction.",
      "Public guidance is not fully consistent about a single correct book orientation. Avoid presenting one disputed orientation as the only acceptable method.",
    ],
    contentGaps: [
      "Give container weight equal importance with protecting the books.",
      "Answer the heavy-books variation within the main article instead of creating a separate overlapping article.",
      "Provide a practical lift-test method rather than a universal book count or unsupported fixed weight limit.",
      "Separate routine moving guidance from preservation guidance for rare, valuable, damaged, or sentimental books.",
      "Compare cardboard and reusable totes neutrally instead of treating either option as universally best.",
    ],
    recommendedAngle:
      "Create a container-neutral, weight-conscious book-packing guide. Make the distinctive practical method: add books gradually, test whether the container remains manageable for the person carrying it, and divide dense hardcovers or oversized books among multiple containers before the load becomes difficult to handle.",
    importantSubIntents: [
      "Packing heavy books without overloading a container",
      "Choosing manageable container sizes",
      "Keeping books supported and preventing shifting",
      "Handling oversized books",
      "Protecting rare, valuable, damaged, or sentimental books",
      "Choosing between sturdy cardboard boxes, reusable totes, or a mixed approach",
      "Labeling, loading, and unpacking book containers",
    ],
    serviceMismatchCautions: [
      "Do not claim reusable totes make lifting safe.",
      "Do not claim reusable totes are cheaper than cardboard boxes.",
      "Do not imply that QC Tote Rental provides long-term book storage, climate-controlled storage, moving labor, or professional conservation services.",
      "Do not present a fixed book count, fixed safe weight, or safety guarantee without an authoritative source and appropriate context.",
    ],
    internalLinkOpportunities: [
      "Use /moving-boxes when explaining how reusable moving totes work, if it helps the reader compare container options.",
      "Use /pricing only when the reader reaches the point of comparing current options.",
      "Use /service-area only when the reader needs to verify availability.",
      "Use /reserve only as a natural final action for a reader who has chosen to consider reusable totes.",
      "Consider the published fragile-items article only if it adds genuinely applicable guidance for delicate or valuable books and its exact slug appears in the published inventory.",
    ],
    approvedExternalResources: [
      {
        organization: "Library of Congress",
        resource: "Preserving Your Books",
        url: "https://guides.loc.gov/preserving-your-books",
        purpose:
          "Additional authoritative guidance for readers handling books that need preservation-oriented care, including rare, valuable, damaged, sentimental, or long-term-stored books.",
        verifiedDate: "2026-11-27",
        status: "approved",
      },
    ],
    measurementPlan: [
      "Record the publication or revision date.",
      "Preserve the baseline of 136 impressions, 0 clicks, and average position 40.01 from the reviewed Search Console export.",
      "Reevaluate the same URL and query cluster after additional Search Console evidence accumulates.",
      "Use clicks, impressions, query coverage, average position, and business-relevant engagement as directional evidence for continuous improvement rather than requiring perfect certainty before improving the article.",
    ],
    generationGuardrails: [
      "Treat Search Console metrics as planning context, not claims to publish in the article.",
      "Treat search-result observations as gap analysis, not material to copy or paraphrase.",
      "Follow all QC Tote Rental Article AI Standards and established business rules.",
      "Preserve the exact calendar slug.",
      "Do not force every suggested internal link or approved external resource into the article; include a link only when it serves the reader naturally.",
      "External URLs are allowlisted. Use only exact URLs in APPROVED EXTERNAL RESOURCES. Do not search for, infer, invent, modify, replace, substitute, or construct another external URL.",
      "If no approved external resource fits naturally, include no external link.",
    ],
  },

  "5-steps-to-organize-home-renovation-storage": {
    slug: "5-steps-to-organize-home-renovation-storage",
    status: "approved",
    researchDate: "2026-11-27",
    recommendedAction: "Generate improved article package for existing planned URL",
    priority: "High",
    primarySearchIntent:
      "Help a homeowner decide what to keep accessible, what to pack into temporary containers, and what needs a larger storage solution while part of the home is under renovation.",
    businessRelevance:
      "The topic is relevant when someone needs temporary organization for smaller household belongings during a remodel. It creates a natural opportunity to discuss reusable plastic moving totes alongside sturdy cardboard boxes without implying that QC Tote Rental provides storage space.",
    searchEvidence: {
      source: "Google Search Console export reviewed for QC Tote Rental",
      dateRange: "Last 3 months export; preserve the export itself as the measurement source",
      existingUrl: "/blog/5-steps-to-organize-home-renovation-storage",
      impressions: 53,
      clicks: 0,
      averagePosition: 29.6,
      observedQueries: [
        "home renovation storage",
        "storage during renovation",
        "storage tips for home renovation",
        "storage for renovations",
        "storage containers home renovation",
      ],
    },
    searchLandscape: [
      "Current results often interpret home renovation storage as self-storage, portable storage containers, unused rooms, garages, basements, attics, or closets rather than only packing containers.",
      "A secondary intent does fit QC Tote Rental: sorting smaller household belongings by access needs, packing less-used items, labeling by room or category, and organizing items so they can be retrieved during the project.",
      "The revised article should distinguish temporary container organization from renting actual storage space instead of competing directly with storage-unit or portable-storage services.",
    ],
    contentGaps: [
      "Distinguish container organization from rented storage space.",
      "Help readers assess project scope before choosing a storage method.",
      "Separate frequently needed belongings from items that can remain packed.",
      "Explain when boxes or totes are useful and when they are insufficient.",
      "Include a retrieval plan so needed belongings do not become buried in stacked containers.",
      "Use room-by-room labeling and a simple inventory.",
      "Account for unpacking and returning belongings after the renovation.",
    ],
    recommendedAngle:
      "Organize the article around a three-group renovation access plan: keep accessible, pack temporarily, and move elsewhere. Make clear that boxes and reusable totes help organize smaller belongings but do not create additional storage space.",
    importantSubIntents: [
      "Choosing between temporary organization and actual storage space",
      "Keeping daily-use belongings accessible",
      "Packing smaller household belongings during a remodel",
      "Labeling containers by room and retrieval need",
      "Creating a reachable temporary retrieval zone",
      "Knowing when furniture or bulky belongings require another storage solution",
      "Planning how belongings return after renovation",
    ],
    serviceMismatchCautions: [
      "Do not imply QC Tote Rental rents self-storage units or portable storage containers.",
      "Do not imply QC Tote Rental stores furniture or other customer belongings.",
      "Do not position reusable totes as appropriate for every renovation or every possession.",
      "Do not imply that a lidded tote alone protects belongings from every renovation hazard.",
      "Do not make health, dust, moisture, mold, lead, or damage-prevention guarantees.",
      "Do not claim totes are cheaper than cardboard or storage services.",
      "Do not treat temporary organization and long-term storage as the same need.",
    ],
    internalLinkOpportunities: [
      "Use /moving-boxes when explaining the role of reusable moving totes for temporarily organizing smaller household belongings.",
      "Use /pricing only when the reader is comparing current container options.",
      "Use /service-area only when the reader needs to verify availability.",
      "Use /reserve only as a natural final action for a reader who has decided reusable totes may fit the renovation plan.",
      "Do not force a blog-to-blog link unless the published inventory contains an article that materially helps the renovation-storage reader.",
    ],
    approvedExternalResources: [],
    measurementPlan: [
      "Record the publication or revision date.",
      "Preserve the baseline of 53 impressions, 0 clicks, and average position 29.6 from the reviewed Search Console export.",
      "Reevaluate the same URL and renovation-storage query cluster after additional Search Console evidence accumulates.",
      "Watch whether the page attracts more relevant variants about organizing belongings during renovation rather than expanding into storage services QC Tote Rental does not provide.",
    ],
    generationGuardrails: [
      "Treat Search Console metrics as planning context, not claims to publish in the article.",
      "Treat search-result observations as gap analysis, not material to copy or paraphrase.",
      "Follow all QC Tote Rental Article AI Standards and established business rules.",
      "Preserve the exact slug.",
      "Do not force every suggested internal link into the article; include a link only when it serves the reader naturally.",
      "No external resources are approved for this article. Do not introduce any external URL into contentHtml.",
      "An authoritative page is not enough for approval: a resource must also have a working exact destination and materially match the specific reader need or article point.",
    ],
  },

  "moving-boxes-vs-plastic-totes": {
    slug: "moving-boxes-vs-plastic-totes",
    status: "approved",
    researchDate: "2026-11-27",
    recommendedAction: "Generate improved article package for existing planned URL",
    priority: "High",
    primarySearchIntent:
      "Help a mover compare cardboard boxes, purchased plastic storage bins, rented reusable moving totes, and a mixed approach based on the belongings, timing, handling plan, moving logistics, and what should happen to the containers after unpacking.",
    businessRelevance:
      "The topic directly overlaps QC Tote Rental's core service and can help readers decide whether renting reusable moving totes fits their move without declaring totes universally better than cardboard or purchased plastic bins.",
    searchEvidence: {
      source: "Google Search Console export reviewed for QC Tote Rental",
      dateRange: "Last 3 months export; preserve the export itself as the measurement source",
      existingUrl: "/blog/moving-boxes-vs-plastic-totes",
      impressions: 62,
      clicks: 0,
      averagePosition: 73.13,
      observedQueries: [
        "moving boxes vs plastic bins",
        "totes or boxes for moving",
        "boxes or totes for moving",
        "plastic bins vs cardboard boxes for moving",
        "moving boxes vs totes",
      ],
    },
    searchLandscape: [
      "Current results commonly compare cost, obtaining containers, assembly and tape, rigidity, labeling, stacking, container weight, what happens after unpacking, move distance, and whether a mixed approach makes sense.",
      "Many competitor pages use a generic pros-and-cons structure, so a simple longer comparison would not create a strong distinction.",
      "Competitor content may blur purchased plastic storage bins with rented reusable moving totes; the revised article should keep those options distinct.",
    ],
    contentGaps: [
      "Separate obtaining or buying cardboard boxes, buying plastic storage bins, and renting reusable moving totes as three distinct choices.",
      "Separate container characteristics from unsupported guarantees about protection, safety, cost, or environmental impact.",
      "Explain how rental returns affect the decision.",
      "Address what happens to containers after unpacking.",
      "Acknowledge specialty cardboard formats for belongings that may not fit a standard tote.",
      "Account for belongings that will remain packed beyond a rental period.",
      "Distinguish local rental logistics from long-distance moving situations where rented containers may be impractical to return.",
      "Use a move-specific decision framework instead of declaring a universal winner.",
    ],
    recommendedAngle:
      "There is no universal winner. Compare cardboard boxes, purchased plastic storage bins, and rented reusable moving totes by asking what is being packed, how long it will remain packed, how the containers will be handled, what should happen after unpacking, and whether a mixed plan is more practical.",
    importantSubIntents: [
      "Cardboard boxes versus plastic bins for one household move",
      "Buying cardboard versus renting reusable moving totes",
      "Buying plastic storage bins versus renting reusable totes",
      "Packing setup and box assembly",
      "Labeling and room organization",
      "Consistent sizing versus specialty container needs",
      "Handling dense or awkward belongings without overloading containers",
      "What happens to containers after unpacking",
      "Local versus long-distance rental logistics",
      "Using a deliberate hybrid container plan",
    ],
    serviceMismatchCautions: [
      "Do not claim reusable totes are cheaper than cardboard.",
      "Do not claim reusable totes are safer or prevent damage.",
      "Do not claim totes are waterproof unless current product evidence supports that exact term.",
      "Do not claim totes are universally better for fragile or heavy belongings.",
      "Do not claim totes are environmentally superior.",
      "Do not claim cardboard is always single-use.",
      "Do not claim every moving company accepts or prefers totes.",
      "Do not imply QC Tote Rental serves long-distance destinations outside its operating model.",
      "Do not treat purchased plastic storage bins and rented reusable moving totes as financially equivalent.",
      "Do not use competitor unit prices as though they represent QC Tote Rental or local cardboard costs.",
    ],
    internalLinkOpportunities: [
      "Use /moving-boxes when explaining how QC Tote Rental's reusable moving totes work.",
      "Use /pricing when the reader reaches the point of comparing the current rental option with the actual cardboard or purchased-bin plan being considered.",
      "Use /service-area when local availability, delivery, or pickup logistics matter.",
      "Use /reserve only after the reader has decided reusable totes may fit the move.",
      "Consider the books article only if it is published at generation time and materially helps a section about dense belongings.",
    ],
    approvedExternalResources: [],
    measurementPlan: [
      "Record the publication or revision date.",
      "Preserve the baseline of 62 impressions, 0 clicks, and average position 73.13 from the reviewed Search Console export.",
      "Reevaluate the same URL and comparison-query cluster after additional Search Console evidence accumulates.",
      "Monitor whether more relevant boxes-versus-bins or boxes-versus-totes query variants appear and whether readers proceed to relevant QC Tote Rental service pages where measurable.",
    ],
    generationGuardrails: [
      "Treat Search Console metrics as planning context, not claims to publish in the article.",
      "Treat search-result observations as gap analysis, not material to copy or paraphrase.",
      "Follow all QC Tote Rental Article AI Standards and established business rules.",
      "Preserve the exact slug.",
      "Do not force every suggested internal link into the article; include a link only when it serves the reader naturally.",
      "No external resources are approved for this article. Do not introduce any external URL into contentHtml.",
      "Keep the comparison neutral enough that a reader can reasonably conclude cardboard, purchased plastic bins, rented reusable totes, or a mixed approach fits the move.",
    ],
  },

  "how-to-pack-holiday-decorations-for-moving": {
    slug: "how-to-pack-holiday-decorations-for-moving",
    status: "approved",
    researchDate: "2026-11-27",
    recommendedAction: "Generate improved article package for existing planned URL",
    priority: "Medium",
    primarySearchIntent:
      "Help someone pack holiday decorations for a move so items remain organized for transport and can be set up efficiently at the new home.",
    businessRelevance:
      "The topic is relevant to household moving and creates a natural opportunity to discuss cardboard boxes, specialty containers, reusable moving totes, or a mixed approach while clearly separating temporary moving containers from long-term seasonal storage.",
    searchEvidence: {
      source: "Current public search-result research reviewed for QC Tote Rental",
      dateRange: "Research completed 2026-11-27; no Search Console page baseline was established in the reviewed export",
      existingUrl: "/blog/how-to-pack-holiday-decorations-for-moving",
      impressions: 0,
      clicks: 0,
      averagePosition: 0,
      observedQueries: [
        "how to pack holiday decorations for moving",
        "packing Christmas decorations for moving",
        "how to pack ornaments for moving",
        "how to pack string lights for moving",
        "moving holiday decorations",
      ],
    },
    searchLandscape: [
      "Current results commonly cover sorting decorations, fragile ornaments, string lights, wreaths, garlands, artificial trees, hardware, labeling, setup order, and seasonal storage.",
      "Many results blur moving and long-term seasonal storage even though a rental container that must be returned may not fit a long-term storage need.",
      "The article should focus on the move and treat the after-unpacking storage decision as a separate step.",
    ],
    contentGaps: [
      "Organize decorations around next-use timing and setup order rather than only by item type.",
      "Keep hooks, stands, timers, cords, and other hardware with the display they support where practical.",
      "Distinguish moving containers from long-term seasonal storage containers.",
      "Give ornaments, string lights, wreaths, garlands, artificial trees, and dense stands different packing plans.",
      "Explain when specialty containers, cardboard, reusable totes, or a mixed approach may fit.",
      "Plan labels around unpacking and setup at the new home.",
    ],
    recommendedAngle:
      "Pack for the next setup, not just for transportation. Organize decorations by when and where they will be used at the new home, while keeping fragile, oversized, dense, or specialty items in containers suited to those needs.",
    importantSubIntents: [
      "Sorting decorations before a move",
      "Packing fragile ornaments",
      "Keeping string lights separated and organized",
      "Packing wreaths, garlands, and artificial trees",
      "Keeping display hardware with the correct decorations",
      "Labeling by setup order or destination area",
      "Choosing moving containers without confusing them with long-term seasonal storage",
    ],
    serviceMismatchCautions: [
      "Do not claim totes prevent ornaments or decorations from breaking.",
      "Do not claim totes make fragile belongings safe.",
      "Do not call totes waterproof or moisture-proof without approved product evidence.",
      "Do not suggest rented QC Tote Rental totes as long-term seasonal storage after the rental period.",
      "Do not claim totes are environmentally superior or cheaper than cardboard.",
      "Do not suggest every holiday decoration fits a standard tote.",
      "Do not place dense tree stands or other heavy hardware with fragile ornaments in examples or image plans.",
      "Do not imply QC Tote Rental supplies specialty ornament dividers or tree-storage containers unless that is established in current business rules.",
    ],
    internalLinkOpportunities: [
      "Use /moving-boxes when explaining reusable totes as one temporary moving-container option.",
      "Use /pricing only when a reader wants to compare the current rental option.",
      "Use /service-area only when availability matters.",
      "Use /reserve only after the reader has decided reusable totes may fit the move.",
      "Consider the published fragile-items article only if its exact slug appears in the inventory and it materially adds guidance for ornaments or delicate decorations.",
    ],
    approvedExternalResources: [],
    measurementPlan: [
      "Record the publication or revision date.",
      "Establish the page baseline from the next relevant Search Console export before drawing performance conclusions.",
      "Monitor query coverage for moving-focused holiday-decoration searches separately from long-term seasonal-storage searches.",
      "Use impressions, clicks, average position, and relevant internal navigation as directional evidence for continuous improvement.",
    ],
    generationGuardrails: [
      "Treat search-result observations as gap analysis, not material to copy or paraphrase.",
      "Follow all QC Tote Rental Article AI Standards and established business rules.",
      "Preserve the exact slug.",
      "Do not force every suggested internal link into the article; include a link only when it serves the reader naturally.",
      "No external resources are approved for this article. Do not introduce any external URL into contentHtml.",
      "Keep the distinction between packing for a move and choosing long-term seasonal storage explicit.",
    ],
  },

  "7-benefits-of-renting-moving-totes-instead-of-buying-boxes": {
    slug: "7-benefits-of-renting-moving-totes-instead-of-buying-boxes",
    status: "approved",
    researchDate: "2026-11-27",
    recommendedAction: "Generate improved article package for existing planned URL",
    priority: "Medium",
    primarySearchIntent:
      "Help someone decide whether the moving-tote rental model fits the move, considering service area, delivery and pickup, rental timing, unpacking plans, return logistics, specialty-container needs, move distance, and whether the customer wants to own containers afterward.",
    businessRelevance:
      "The topic directly supports QC Tote Rental's service, but it needs a distinct role from the neutral boxes-versus-totes comparison article and the main moving-boxes service page.",
    searchEvidence: {
      source: "Google Search Console export reviewed for QC Tote Rental",
      dateRange: "Last 3 months export; preserve the export itself as the measurement source",
      existingUrl: "/blog/7-benefits-of-renting-moving-totes-instead-of-buying-boxes",
      impressions: 12,
      clicks: 0,
      averagePosition: 14,
      observedQueries: [
        "rent moving totes",
        "moving tote rental",
        "rent moving boxes",
        "reusable moving box rental",
        "renting moving totes instead of buying boxes",
      ],
    },
    searchLandscape: [
      "Current results frequently discuss container setup, delivery and pickup, post-move cleanup, rental returns, cost, durability, and mixed-container strategies.",
      "A generic benefits list would overlap with the service page and the boxes-versus-totes comparison article.",
      "The clearest distinct role is explaining when the temporary rental operating model fits and when it does not.",
    ],
    contentGaps: [
      "Explain the difference between renting temporary reusable moving containers and buying permanent storage bins.",
      "Make rental timing and return logistics part of the decision rather than hiding them.",
      "Explain when local delivery and pickup can remove useful errands without assigning an invented monetary value to convenience.",
      "Address when consistent container sizing helps organization without turning that characteristic into a safety or protection guarantee.",
      "Explain when cardboard, owned containers, or specialty boxes may fit better.",
      "Include a practical fit checklist before directing readers toward current service information.",
      "Preserve a distinct role from the neutral container-comparison article and monitor future query overlap before considering consolidation.",
    ],
    recommendedAngle:
      "Reframe the article around when renting moving totes makes sense and when it may not. Focus on the fit of the rental model, not an arbitrary numbered list of promotional benefits.",
    importantSubIntents: [
      "Understanding what a moving-tote rental includes",
      "Deciding whether delivery and pickup fit the move",
      "Planning packing and unpacking within a rental period",
      "Deciding whether the customer wants to own containers afterward",
      "Considering specialty box needs",
      "Considering one-way or long-distance return logistics",
      "Knowing when cardboard or owned containers may be more practical",
      "Checking current service area, pricing, and reservation details",
    ],
    serviceMismatchCautions: [
      "Do not claim rented totes are cheaper than cardboard.",
      "Do not assign a dollar value to convenience or saved time.",
      "Do not claim totes prevent damage or are safer to carry.",
      "Do not call totes waterproof without approved product evidence.",
      "Do not claim totes are environmentally superior.",
      "Do not claim cardboard is always disposable or single-use.",
      "Do not minimize the rental deadline or return requirement.",
      "Do not imply rented totes are intended for long-term storage.",
      "Do not imply every move or address is eligible for delivery and pickup.",
      "Do not claim uniform totes fit every household item.",
      "Do not hide situations where cardboard, owned containers, or specialty boxes may be more practical.",
    ],
    internalLinkOpportunities: [
      "Use /moving-boxes for current service operation and established tote characteristics.",
      "Use /pricing when readers want actual current rental details.",
      "Use /service-area when determining delivery and pickup eligibility.",
      "Use /reserve only after the fit checklist and only for readers ready to consider the service.",
      "Link to /blog/moving-boxes-vs-plastic-totes only when that exact slug is in the published inventory and the reader needs the separate container-selection comparison.",
    ],
    approvedExternalResources: [],
    measurementPlan: [
      "Record the publication or revision date.",
      "Preserve the baseline of 12 impressions, 0 clicks, and average position 14 from the reviewed Search Console export.",
      "Monitor which queries Google assigns to this page versus /blog/moving-boxes-vs-plastic-totes and /moving-boxes.",
      "Reconsider consolidation only if future query-page evidence shows persistent overlap or the page fails to establish a distinct rental-fit role.",
      "Monitor qualified navigation toward current service, pricing, service-area, and reservation pages where measurable.",
    ],
    generationGuardrails: [
      "Treat Search Console metrics as planning context, not claims to publish in the article.",
      "Treat search-result observations as gap analysis, not material to copy or paraphrase.",
      "Follow all QC Tote Rental Article AI Standards and established business rules.",
      "Preserve the exact slug even if the visible title is reframed.",
      "Do not force every suggested internal link into the article; include a link only when it serves the reader naturally.",
      "No external resources are approved for this article. Do not introduce any external URL into contentHtml.",
      "Keep this page focused on rental-model fit; keep the boxes-versus-totes article focused on container selection and the /moving-boxes page focused on current service details.",
    ],
  },
};

export function getArticleOpportunityBrief(slug: string) {
  return articleOpportunityBriefs[slug] ?? null;
}

export function formatArticleOpportunityBrief(brief: ArticleOpportunityBrief) {
  const externalResources = brief.approvedExternalResources.length
    ? brief.approvedExternalResources.flatMap((resource) => [
        `- Organization: ${resource.organization}`,
        `  Resource: ${resource.resource}`,
        `  Exact approved URL: ${resource.url}`,
        `  Purpose: ${resource.purpose}`,
        `  Verified date: ${resource.verifiedDate}`,
        `  Status: ${resource.status}`,
      ])
    : ["- None. No external URLs are approved for this article."];

  const lines = [
    "APPROVED SEARCH AND CONTENT OPPORTUNITY BRIEF",
    `Status: ${brief.status}`,
    `Research date: ${brief.researchDate}`,
    `Recommended action: ${brief.recommendedAction}`,
    `Priority: ${brief.priority}`,
    "",
    "PRIMARY SEARCH INTENT",
    brief.primarySearchIntent,
    "",
    "BUSINESS RELEVANCE",
    brief.businessRelevance,
    "",
    "SEARCH EVIDENCE",
    `Source: ${brief.searchEvidence.source}`,
    `Date range: ${brief.searchEvidence.dateRange}`,
    `Existing URL: ${brief.searchEvidence.existingUrl}`,
    `Baseline: ${brief.searchEvidence.impressions} impressions; ${brief.searchEvidence.clicks} clicks; average position ${brief.searchEvidence.averagePosition}`,
    "Observed queries:",
    ...brief.searchEvidence.observedQueries.map((item) => `- ${item}`),
    "",
    "CURRENT SEARCH LANDSCAPE",
    ...brief.searchLandscape.map((item) => `- ${item}`),
    "",
    "CONTENT GAPS",
    ...brief.contentGaps.map((item) => `- ${item}`),
    "",
    "RECOMMENDED ANGLE",
    brief.recommendedAngle,
    "",
    "IMPORTANT SUB-INTENTS",
    ...brief.importantSubIntents.map((item) => `- ${item}`),
    "",
    "SERVICE-MISMATCH CAUTIONS",
    ...brief.serviceMismatchCautions.map((item) => `- ${item}`),
    "",
    "INTERNAL-LINK OPPORTUNITIES",
    ...brief.internalLinkOpportunities.map((item) => `- ${item}`),
    "",
    "APPROVED EXTERNAL RESOURCES",
    ...externalResources,
    "",
    "MEASUREMENT PLAN",
    ...brief.measurementPlan.map((item) => `- ${item}`),
    "",
    "GENERATION GUARDRAILS",
    ...brief.generationGuardrails.map((item) => `- ${item}`),
  ];

  return lines.join("\n");
}

export type EditorialWorkType = "rewrite" | "new-article" | "research" | "measurement";
export type EditorialDecision =
  | "Rewrite"
  | "Reframe"
  | "Create"
  | "Research"
  | "Consolidate / decide"
  | "Measure";

export type EditorialCalendarItem = {
  publishDate: string;
  title: string;
  slug: string;
  intent: "Local / customer intent" | "Helpful / informational" | "Seasonal / local" | "Helpful / informational";
  workType: EditorialWorkType;
  decision: EditorialDecision;
  note: string;
  packageId?: string;
};

export const editorialCalendar: EditorialCalendarItem[] = [
  {
    publishDate: "2026-11-30",
    title: "How to Pack Books for Moving Without Making Boxes Too Heavy",
    slug: "how-to-pack-books-for-moving",
    intent: "Helpful / informational",
    workType: "rewrite",
    decision: "Rewrite",
    note: "High-priority existing-page revision supported by the approved Opportunity Brief and observed book-packing search visibility.",
  },
  {
    publishDate: "2026-12-07",
    title: "Moving Boxes vs. Plastic Totes: Which Is Worth It?",
    slug: "moving-boxes-vs-plastic-totes",
    intent: "Local / customer intent",
    workType: "rewrite",
    decision: "Rewrite",
    note: "High-priority container-selection page. Keep its job distinct from rental-model fit and the main moving-boxes service page.",
  },
  {
    publishDate: "2026-12-14",
    title: "How to Pack Holiday Decorations for a Move",
    slug: "how-to-pack-holiday-decorations-for-moving",
    intent: "Seasonal / local",
    workType: "rewrite",
    decision: "Rewrite",
    note: "Seasonally timely existing-page revision focused on packing for the next setup rather than generic holiday storage.",
  },
  {
    publishDate: "2026-12-21",
    title: "Research, internal-link, and measurement week",
    slug: "research-review-2026-12-21",
    intent: "Helpful / informational",
    workType: "research",
    decision: "Research",
    note: "Audit revised packages, internal-link paths, image plans, and preserved baselines. No forced publication.",
  },
  {
    publishDate: "2026-12-28",
    title: "5 Steps to Organize Home Renovation Storage",
    slug: "5-steps-to-organize-home-renovation-storage",
    intent: "Helpful / informational",
    workType: "rewrite",
    decision: "Rewrite",
    note: "High-priority existing-page revision supported by renovation-storage search visibility. Avoid implying that QC Tote Rental rents storage space.",
  },
  {
    publishDate: "2027-01-04",
    title: "When Does Renting Moving Totes Make Sense?",
    slug: "7-benefits-of-renting-moving-totes-instead-of-buying-boxes",
    intent: "Local / customer intent",
    workType: "rewrite",
    decision: "Reframe",
    note: "Preserve the existing slug while replacing the promotional listicle angle with an honest rental-model fit guide.",
  },
  {
    publishDate: "2027-01-11",
    title: "What Size Moving Boxes Do You Need? What Fits Standard Totes and What Needs a Specialty Box",
    slug: "what-size-moving-boxes-do-you-need",
    intent: "Local / customer intent",
    workType: "new-article",
    decision: "Create",
    note: "Create only after an Opportunity Brief confirms the page job, overlap boundaries, and specialty-container guidance.",
  },
  {
    publishDate: "2027-01-18",
    title: "What to Pack First and Last When Moving",
    slug: "what-to-pack-first-and-last-when-moving",
    intent: "Helpful / informational",
    workType: "new-article",
    decision: "Create",
    note: "Consolidate packing-order guidance into one stronger sequencing resource while keeping first-night essentials separate.",
  },
  {
    publishDate: "2027-01-25",
    title: "First-Night Moving Box Checklist",
    slug: "first-night-moving-box",
    intent: "Helpful / informational",
    workType: "new-article",
    decision: "Create",
    note: "Keep this page focused on immediate access after arrival, not the broader order in which the household should be packed.",
  },
  {
    publishDate: "2027-02-01",
    title: "How to Pack Clothes for Moving: Wardrobe Boxes, Bags, Cardboard, and Totes",
    slug: "how-to-pack-clothes-for-moving",
    intent: "Helpful / informational",
    workType: "new-article",
    decision: "Create",
    note: "Address wardrobe boxes and moving bags honestly while explaining where standard reusable totes do and do not fit.",
  },
  {
    publishDate: "2027-02-08",
    title: "Kitchen Packing Guide: What to Pack First, Protect, and Keep Accessible",
    slug: "how-to-pack-a-kitchen-for-moving",
    intent: "Helpful / informational",
    workType: "new-article",
    decision: "Create",
    note: "Proceed only after overlap review confirms a distinct whole-room sequence from fragile-kitchen guidance.",
  },
  {
    publishDate: "2027-02-15",
    title: "Fragile Kitchen Items: Dishes, Glasses, and Specialty Pieces",
    slug: "how-to-pack-fragile-kitchen-items",
    intent: "Helpful / informational",
    workType: "research",
    decision: "Consolidate / decide",
    note: "Research whether this deserves a separate article or should be consolidated with the kitchen guide and existing fragile-item coverage.",
  },
  {
    publishDate: "2027-02-22",
    title: "Search Console review and next-quarter planning",
    slug: "measurement-review-2027-02-22",
    intent: "Helpful / informational",
    workType: "measurement",
    decision: "Measure",
    note: "Compare query assignment, qualified visits, internal navigation, and business-relevant actions before naming the next full batch.",
  },
];

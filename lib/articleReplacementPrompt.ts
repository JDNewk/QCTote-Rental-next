import type { ArticlePackage } from "@/lib/articlePackageContract";

export type PublishedArticleForReplacement = { title: string; slug: string };

export type ReplacementArticleSnapshot = {
  title: string;
  slug: string;
  subtitle: string;
  category: string;
  authorName: string;
  readTime: string;
  metaTitle: string;
  metaDescription: string;
  facebookBlurb: string;
  contentHtml: string;
};

export function buildArticleReplacementRequest({
  article,
  publishedArticles,
}: {
  article: ReplacementArticleSnapshot;
  publishedArticles: PublishedArticleForReplacement[];
}) {
  const publishedInventory = publishedArticles.length
    ? publishedArticles.map((item) => `- ${item.title}\n  slug: ${item.slug}`).join("\n")
    : "- No other published blog articles are currently available for blog-to-blog linking.";

  return `Create and attach a downloadable JSON file. Do not return the completed package only as chat text.\n\nRequired filename: ${article.slug}.json\n\nCreate a complete replacement QC Tote Rental Article Package version 3 for the EXISTING ARTICLE below. This is a substantive editorial refresh of an existing page, not a new article.\n\nNON-NEGOTIABLE REPLACEMENT RULES\n- Preserve the exact existing slug: ${article.slug}\n- Do not create a new URL or alternate slug.\n- Evaluate the existing article critically. Do not merely paraphrase it paragraph by paragraph.\n- Preserve accurate, genuinely useful material when appropriate, but replace generic, thin, repetitive, outdated, unsupported, or poorly structured material.\n- Write for a person planning a move first, using practical American English.\n- Answer the searcher's question directly. Avoid filler, keyword stuffing, exaggerated marketing, and generic AI introductions.\n- Introduce QC Tote Rental only where relevant.\n- Do not invent statistics, testimonials, prices, savings, environmental claims, safety claims, performance claims, policies, service terms, or business facts.\n- Do not claim reusable totes are cheaper than cardboard boxes.\n\nLOCATION-SPECIFIC ARTICLES\n- If the article is focused on a specific city, town, neighborhood, county, or other geographic area, research that location before rewriting it.\n- Use current authoritative sources for local factual details. Prefer official city, county, state, municipal, utility, public-service, transportation, waste/recycling, housing, or other primary sources appropriate to the topic.\n- Do not rely on the location name itself to make a generic moving article local.\n- Include multiple substantive local details only when they materially help the reader and can be verified.\n- Integrate meaningful local relevance early enough that the article structure reflects the location-specific search intent.\n- Favor durable local information in evergreen articles. Do not embed short-lived conditions such as active construction projects, temporary closures, current weather disruptions, or event restrictions unless the article is intentionally time-sensitive. Instead, direct readers to the authoritative current-information resource when useful.\n- Distinguish verified local facts from general moving advice. Do not present a recommendation as a local rule.\n- Do not invent local regulations, fees, schedules, services, neighborhoods, building features, traffic conditions, disposal rules, or geographic details.\n- Local usefulness test: if the location name and state were removed, a substantial part of the article should no longer work unchanged for another location.\n- After attaching the JSON, provide a concise LOCAL RESEARCH USED section in the chat response, outside the JSON. For each source include the source title, organization or publisher, URL, and the factual claim or claims it supports.\n- Do not add research notes or citations to the JSON solely for audit purposes.\n\nSEO AND LINKS\n- Use the exact existing slug.\n- Create a concise SEO title and natural meta description.\n- Use a useful H2/H3 hierarchy.\n- Fixed internal links may use only /, /moving-boxes, /pricing, /service-area, and /reserve.\n- Blog links may use only exact slugs from CURRENT PUBLISHED ARTICLE INVENTORY.\n- Never infer or manufacture a /blog/ slug.\n\nFACEBOOK BLURB\n- Include facebookBlurb as an editable proposal for a Facebook Page post.\n- Write one compact paragraph, generally 1-2 sentences.\n- Put the complete useful point in the first sentence.\n- Do not include a URL or hashtags by default.\n- Do not invent urgency, discounts, savings, or unsupported claims.\n- This is draft copy for human review and does not authorize Facebook publishing.\n\nARTICLE HTML\n- contentHtml must contain article-body HTML only, without the page H1.\n- Use clean semantic HTML, not Markdown.\n- Use site-relative URLs for QC Tote Rental internal links.\n\nFRESH IMAGE PLAN\n- Re-evaluate the revised article's visual needs from scratch. Do not preserve the old image plan simply because the current article already has images.\n- Include a useful featured-image plan and body images only where they materially improve the article.\n- Every image needs a unique id, kind, recommendation, altText, required flag, and detailed scene-specific generationPrompt.\n- Make each generationPrompt specific enough to create a useful image for that exact point in the article. Avoid vague prompts and avoid multiple images that show essentially the same scene.\n- Body images normally include width 33, 50, 75, or 100 plus a human-readable location.\n- Insert body markers exactly as <!--ARTICLE_IMAGE:image-id-->.\n- Set useQcToteVisualStandard to true when an image depicts QC Tote Rental-style totes.\n\nReturn valid JSON only, using this structure:\n{\n  "version": 3,\n  "title": "...",\n  "slug": "${article.slug}",\n  "subtitle": "...",\n  "category": "Moving Tips",\n  "authorName": "QC Tote Rental Editorial Team",\n  "readTime": "...",\n  "metaTitle": "...",\n  "metaDescription": "...",\n  "facebookBlurb": "...",\n  "contentHtml": "...",\n  "includeTableOfContents": true,\n  "images": [],\n  "relatedArticleLinks": []\n}\n\nFINAL VALIDATION\n- Version is exactly 3.\n- Slug is exactly ${article.slug}.\n- The rewrite is a substantive editorial improvement, not a light paraphrase.\n- contentHtml is valid HTML.\n- No unsupported claims or invented URLs exist.\n- Location-specific claims are verified and durable enough for the article's intended lifespan.\n- The fresh image plan is article-specific, non-repetitive, and includes detailed generation prompts.\n- All body markers match image IDs.\n- JSON parses with no comments or trailing commas.\n\nCURRENT EXISTING ARTICLE\nTitle: ${article.title}\nSlug: ${article.slug}\nSubtitle: ${article.subtitle}\nCategory: ${article.category}\nAuthor: ${article.authorName}\nRead time: ${article.readTime}\nSEO title: ${article.metaTitle}\nMeta description: ${article.metaDescription}\nCurrent Facebook blurb: ${article.facebookBlurb}\n\nCURRENT ARTICLE HTML\n${article.contentHtml}\n\nCURRENT PUBLISHED ARTICLE INVENTORY\n${publishedInventory}\n\nCreate and attach the completed replacement package as ${article.slug}.json.`;
}


export function validateReplacementPackage(value: unknown, expectedSlug: string): ArticlePackage {
  if (!value || typeof value !== "object") throw new Error("The selected file is not a valid article package.");
  const article = value as Partial<ArticlePackage>;
  if (article.version !== 3) throw new Error("Replacement packages must use Article Package version 3.");
  if (!article.title?.trim()) throw new Error("The replacement package is missing a title.");
  if (!article.contentHtml?.trim()) throw new Error("The replacement package is missing article content.");
  if (article.slug !== expectedSlug) throw new Error(`Replacement package slug must exactly match "${expectedSlug}".`);
  const ids = new Set<string>();
  for (const image of article.images ?? []) {
    if (!image.id?.trim()) throw new Error("Every image recommendation must have an id.");
    if (ids.has(image.id)) throw new Error(`The image id "${image.id}" is duplicated.`);
    if (image.kind !== "featured" && image.kind !== "body") throw new Error(`The image recommendation "${image.id}" has an unsupported kind.`);
    if (!image.generationPrompt?.trim()) throw new Error(`The image recommendation "${image.id}" is missing a generationPrompt.`);
    ids.add(image.id);
  }
  return article as ArticlePackage;
}

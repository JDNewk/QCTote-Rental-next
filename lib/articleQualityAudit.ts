import type { ApprovedOpportunityBriefView } from "@/lib/approvedOpportunityBrief";

export type ArticleQualityAuditLevel = "PASS" | "WARNING" | "NEEDS_REVIEW";

export type ArticleQualityAuditItem = {
  id: string;
  group:
    | "Brief alignment"
    | "Metadata"
    | "Structure"
    | "Links"
    | "Media"
    | "Research safeguards"
    | "Facebook";
  level: ArticleQualityAuditLevel;
  title: string;
  detail: string;
};

export type ArticleQualityAuditResult = {
  generatedAt: string;
  articleTitle: string;
  articleSlug: string;
  briefSource: "stored" | "legacy" | "none";
  summary: Record<ArticleQualityAuditLevel, number>;
  items: ArticleQualityAuditItem[];
};

type AuditArticle = {
  title: string | null;
  slug: string | null;
  contentHtml: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  imageUrl: string | null;
  facebookBlurb: string | null;
  facebookPostingEnabled: boolean;
};

type PublishedArticle = {
  slug: string;
};

type ExtractedLink = {
  href: string;
  text: string;
};

const APPROVED_SITE_ROUTES = new Set([
  "/",
  "/moving-boxes",
  "/pricing",
  "/service-area",
  "/reserve",
]);

function stripHtml(value: string) {
  return value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function extractLinks(html: string): ExtractedLink[] {
  const links: ExtractedLink[] = [];
  const regex = /<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    links.push({
      href: match[1].trim(),
      text: stripHtml(match[2]),
    });
  }
  return links;
}

function extractHeadings(html: string) {
  const headings: Array<{ level: 2 | 3; text: string }> = [];
  const regex = /<h([23])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    headings.push({
      level: Number(match[1]) as 2 | 3,
      text: stripHtml(match[2]),
    });
  }
  return headings;
}

function extractImages(html: string) {
  const images: Array<{ src: string; alt: string }> = [];
  const regex = /<img\b([^>]*)>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const attributes = match[1];
    const src = /\bsrc\s*=\s*["']([^"']*)["']/i.exec(attributes)?.[1]?.trim() ?? "";
    const alt = /\balt\s*=\s*["']([^"']*)["']/i.exec(attributes)?.[1]?.trim() ?? "";
    images.push({ src, alt });
  }
  return images;
}

function normalizedUrl(value: string) {
  try {
    return new URL(value).toString();
  } catch {
    return value;
  }
}

function add(
  items: ArticleQualityAuditItem[],
  item: ArticleQualityAuditItem,
) {
  items.push(item);
}

export function auditArticleQuality(input: {
  article: AuditArticle;
  brief: ApprovedOpportunityBriefView | null;
  publishedArticles: PublishedArticle[];
}): ArticleQualityAuditResult {
  const { article, brief } = input;
  const items: ArticleQualityAuditItem[] = [];
  const title = article.title?.trim() ?? "";
  const slug = article.slug?.trim() ?? "";
  const html = article.contentHtml?.trim() ?? "";
  const text = stripHtml(html);
  const lowerText = text.toLowerCase();
  const publishedSlugs = new Set(input.publishedArticles.map((item) => item.slug));

  add(items, {
    id: "brief-available",
    group: "Brief alignment",
    level: brief ? "PASS" : "NEEDS_REVIEW",
    title: brief ? "Approved Opportunity Brief found" : "No approved Opportunity Brief found",
    detail: brief
      ? `Audit authority: ${brief.source === "stored" ? "approved stored brief" : "legacy approved brief"}.`
      : "Review the article without brief-based coverage checks, or approve an Opportunity Brief before publication.",
  });

  if (brief) {
    add(items, {
      id: "intent-review",
      group: "Brief alignment",
      level: "NEEDS_REVIEW",
      title: "Confirm the opening answers the approved primary intent",
      detail: brief.primarySearchIntent,
    });
    add(items, {
      id: "angle-review",
      group: "Brief alignment",
      level: "NEEDS_REVIEW",
      title: "Confirm the article follows the approved angle",
      detail: brief.recommendedAngle,
    });
    add(items, {
      id: "gaps-review",
      group: "Brief alignment",
      level: "NEEDS_REVIEW",
      title: "Confirm approved content gaps are addressed",
      detail: brief.contentGaps.join(" | ") || "No content gaps were recorded.",
    });
    add(items, {
      id: "subintents-review",
      group: "Brief alignment",
      level: "NEEDS_REVIEW",
      title: "Confirm important sub-intents receive appropriate coverage",
      detail: brief.importantSubIntents.join(" | ") || "No sub-intents were recorded.",
    });
    add(items, {
      id: "cautions-review",
      group: "Brief alignment",
      level: "NEEDS_REVIEW",
      title: "Confirm service-mismatch cautions are respected",
      detail: brief.serviceMismatchCautions.join(" | ") || "No cautions were recorded.",
    });
  }

  add(items, {
    id: "title",
    group: "Metadata",
    level: title ? "PASS" : "WARNING",
    title: title ? "Article title is present" : "Article title is missing",
    detail: title || "Add a clear article title.",
  });
  add(items, {
    id: "slug",
    group: "Metadata",
    level: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? "PASS" : "WARNING",
    title: "Slug format",
    detail: slug || "A valid lowercase hyphenated slug is required.",
  });
  add(items, {
    id: "meta-title",
    group: "Metadata",
    level: article.metaTitle?.trim() ? "PASS" : "WARNING",
    title: article.metaTitle?.trim() ? "SEO title is present" : "SEO title is missing",
    detail: article.metaTitle?.trim() || "Add an SEO title that accurately represents the article.",
  });
  add(items, {
    id: "meta-description",
    group: "Metadata",
    level: article.metaDescription?.trim() ? "PASS" : "WARNING",
    title: article.metaDescription?.trim() ? "Meta description is present" : "Meta description is missing",
    detail: article.metaDescription?.trim() || "Add a natural description of the article.",
  });

  const headings = extractHeadings(html);
  const h2s = headings.filter((heading) => heading.level === 2);
  const emptyHeadings = headings.filter((heading) => !heading.text);
  const startsWithH3 = headings[0]?.level === 3;
  add(items, {
    id: "h2-structure",
    group: "Structure",
    level: h2s.length >= 2 ? "PASS" : "WARNING",
    title: h2s.length >= 2 ? "Useful H2 structure detected" : "Article has limited H2 structure",
    detail: `${h2s.length} H2 heading${h2s.length === 1 ? "" : "s"} detected.`,
  });
  add(items, {
    id: "empty-headings",
    group: "Structure",
    level: emptyHeadings.length === 0 ? "PASS" : "WARNING",
    title: emptyHeadings.length === 0 ? "No empty headings detected" : "Empty headings detected",
    detail: emptyHeadings.length === 0 ? "Heading text is present." : `${emptyHeadings.length} heading(s) need text.`,
  });
  add(items, {
    id: "heading-order",
    group: "Structure",
    level: startsWithH3 ? "WARNING" : "PASS",
    title: startsWithH3 ? "Heading hierarchy starts with H3" : "Heading hierarchy starts appropriately",
    detail: startsWithH3 ? "Use an H2 before the first H3." : "No initial H3 hierarchy issue detected.",
  });

  const paragraphs = html.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi) ?? [];
  const longParagraphs = paragraphs.filter((paragraph) => stripHtml(paragraph).length > 700);
  add(items, {
    id: "long-paragraphs",
    group: "Structure",
    level: longParagraphs.length ? "WARNING" : "PASS",
    title: longParagraphs.length ? "Very long paragraphs detected" : "No very long paragraphs detected",
    detail: longParagraphs.length ? `${longParagraphs.length} paragraph(s) exceed 700 characters.` : "Paragraph lengths passed the mechanical check.",
  });

  const links = extractLinks(html);
  const approvedExternalUrls = new Set(
    (brief?.approvedExternalUrls ?? []).map(normalizedUrl),
  );
  const invalidLinks: string[] = [];
  const unapprovedExternalLinks: string[] = [];
  for (const link of links) {
    if (link.href.startsWith("#")) continue;
    if (link.href.startsWith("/blog/")) {
      const rawSlug = link.href.slice(6).split(/[?#]/, 1)[0];
      let linkedSlug = rawSlug;
      try {
        linkedSlug = decodeURIComponent(rawSlug);
      } catch {}
      if (!publishedSlugs.has(linkedSlug)) {
        invalidLinks.push(`${link.href} is not a currently published article.`);
      }
      continue;
    }
    if (link.href.startsWith("/")) {
      const path = link.href.split(/[?#]/, 1)[0];
      if (!APPROVED_SITE_ROUTES.has(path)) {
        invalidLinks.push(`${link.href} is not an approved fixed site route.`);
      }
      continue;
    }
    if (/^https?:\/\//i.test(link.href)) {
      if (!approvedExternalUrls.has(normalizedUrl(link.href))) {
        unapprovedExternalLinks.push(link.href);
      }
      continue;
    }
    if (/^(mailto:|tel:)/i.test(link.href)) continue;
    invalidLinks.push(`${link.href} is malformed or unsupported.`);
  }
  add(items, {
    id: "internal-links",
    group: "Links",
    level: invalidLinks.length ? "WARNING" : "PASS",
    title: invalidLinks.length ? "Invalid or unavailable internal links found" : "Internal links passed validation",
    detail: invalidLinks.length ? invalidLinks.join(" | ") : `${links.length} link(s) checked.`,
  });
  add(items, {
    id: "external-links",
    group: "Links",
    level: unapprovedExternalLinks.length ? "WARNING" : "PASS",
    title: unapprovedExternalLinks.length ? "Unapproved external links found" : "External links match the approved allowlist",
    detail: unapprovedExternalLinks.length ? unapprovedExternalLinks.join(" | ") : approvedExternalUrls.size ? "No unapproved external URLs detected." : "No external URLs were approved; none were detected.",
  });

  const images = extractImages(html);
  const missingAlt = images.filter((image) => !image.alt);
  const brokenImages = images.filter((image) => !image.src);
  add(items, {
    id: "featured-image",
    group: "Media",
    level: article.imageUrl?.trim() ? "PASS" : "WARNING",
    title: article.imageUrl?.trim() ? "Featured image is present" : "Featured image is missing",
    detail: article.imageUrl?.trim() || "Add a featured image before publication.",
  });
  add(items, {
    id: "image-alt",
    group: "Media",
    level: missingAlt.length ? "WARNING" : "PASS",
    title: missingAlt.length ? "Body images without alt text found" : "Body-image alt text passed",
    detail: missingAlt.length ? `${missingAlt.length} image(s) need useful alt text.` : `${images.length} body image(s) checked.`,
  });
  add(items, {
    id: "image-src",
    group: "Media",
    level: brokenImages.length ? "WARNING" : "PASS",
    title: brokenImages.length ? "Body images with empty URLs found" : "Body-image URLs passed",
    detail: brokenImages.length ? `${brokenImages.length} image(s) have no source URL.` : "No empty body-image URLs detected.",
  });
  add(items, {
    id: "image-markers",
    group: "Media",
    level: /ARTICLE_IMAGE:/i.test(html) ? "WARNING" : "PASS",
    title: /ARTICLE_IMAGE:/i.test(html) ? "Unresolved article-image markers found" : "No unresolved article-image markers",
    detail: /ARTICLE_IMAGE:/i.test(html) ? "Replace or remove remaining ARTICLE_IMAGE markers." : "Image markers were resolved.",
  });

  const researchLeakPatterns = [
    /average position\s+\d/i,
    /\b\d+\s+impressions\b/i,
    /search console (?:export|snapshot|baseline)/i,
    /google trends (?:score|volume|searches)/i,
  ];
  const leakedResearch = researchLeakPatterns.some((pattern) => pattern.test(lowerText));
  add(items, {
    id: "research-leakage",
    group: "Research safeguards",
    level: leakedResearch ? "WARNING" : "PASS",
    title: leakedResearch ? "Possible research metrics or notes in reader-facing copy" : "No obvious research-metric leakage detected",
    detail: leakedResearch ? "Review the article for Search Console, Google Trends, or research-note language that should remain internal." : "Mechanical patterns did not find obvious internal research metrics.",
  });

  const facebookBlurb = article.facebookBlurb?.trim() ?? "";
  const facebookHasUrl = /https?:\/\/|www\./i.test(facebookBlurb);
  add(items, {
    id: "facebook-blurb",
    group: "Facebook",
    level: facebookBlurb ? "PASS" : "WARNING",
    title: facebookBlurb ? "Facebook blurb is present" : "Facebook blurb is missing",
    detail: facebookBlurb || "Add a concise Facebook blurb before approving Facebook posting.",
  });
  add(items, {
    id: "facebook-url",
    group: "Facebook",
    level: facebookHasUrl ? "WARNING" : "PASS",
    title: facebookHasUrl ? "Facebook blurb contains a manual URL" : "Facebook blurb has no manual URL",
    detail: facebookHasUrl ? "Remove the URL; the publishing system attaches the saved article URL." : "No URL detected in the Facebook blurb.",
  });
  add(items, {
    id: "facebook-approval",
    group: "Facebook",
    level: article.facebookPostingEnabled && !facebookBlurb ? "WARNING" : "PASS",
    title: article.facebookPostingEnabled ? "Facebook posting is approved" : "Facebook posting is not approved",
    detail: article.facebookPostingEnabled
      ? facebookBlurb
        ? "Approval and blurb are both present."
        : "Facebook approval is on, but the blurb is missing."
      : "This is informational; approval is optional.",
  });

  const summary: Record<ArticleQualityAuditLevel, number> = {
    PASS: 0,
    WARNING: 0,
    NEEDS_REVIEW: 0,
  };
  for (const item of items) summary[item.level] += 1;

  return {
    generatedAt: new Date().toISOString(),
    articleTitle: title,
    articleSlug: slug,
    briefSource: brief?.source ?? "none",
    summary,
    items,
  };
}

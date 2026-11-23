import { isAdmin, isSameOrigin } from "@/lib/adminAuth";
import { getPrisma } from "@/lib/prisma";

const APPROVED_SITE_ROUTES = new Set(["/", "/moving-boxes", "/pricing", "/service-area", "/reserve"]);

type LinkAuditItem = {
  href: string;
  text: string;
  kind: "site" | "blog" | "external" | "anchor";
  valid: boolean;
  status?: "published" | "draft" | "scheduled" | "not-found";
  reason?: string;
};

type LinkArticleRow = { slug: string | null; publishedAt: Date | null };

function extractLinks(html: string) {
  const links: Array<{ href: string; text: string }> = [];
  const anchorRegex = /<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = anchorRegex.exec(html)) !== null) {
    links.push({ href: match[1].trim(), text: match[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() });
  }
  return links;
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Unauthorized." }, { status: 401 });
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid origin." }, { status: 403 });
  try {
    const body = await request.json();
    const contentHtml = String(body?.contentHtml ?? "");
    if (!contentHtml.trim()) return Response.json({ error: "Article content is required." }, { status: 400 });

    const rows: LinkArticleRow[] = await getPrisma().article.findMany({
      where: { slug: { not: null } },
      select: { slug: true, publishedAt: true },
    });
    const bySlug = new Map<string, LinkArticleRow>(
      rows.filter((item): item is LinkArticleRow & { slug: string } => Boolean(item.slug)).map((item) => [item.slug, item]),
    );
    const now = new Date();
    const linkAudit: LinkAuditItem[] = extractLinks(contentHtml).map(({ href, text }) => {
      if (href.startsWith("#")) return { href, text, kind: "anchor", valid: true };
      if (/^(https?:\/\/|mailto:|tel:)/i.test(href)) return { href, text, kind: "external", valid: true };
      if (href.startsWith("/blog/")) {
        const raw = href.slice(6).split(/[?#]/, 1)[0];
        let slug = raw;
        try { slug = decodeURIComponent(raw); } catch {}
        const article = bySlug.get(slug);
        if (!article) return { href, text, kind: "blog", valid: false, status: "not-found", reason: `No article with slug "${slug}" exists.` };
        if (!article.publishedAt) return { href, text, kind: "blog", valid: false, status: "draft", reason: `The article "${slug}" is still a draft.` };
        if (article.publishedAt > now) return { href, text, kind: "blog", valid: false, status: "scheduled", reason: `The article "${slug}" is scheduled for the future.` };
        return { href, text, kind: "blog", valid: true, status: "published" };
      }
      if (href.startsWith("/")) {
        const path = href.split(/[?#]/, 1)[0];
        const valid = APPROVED_SITE_ROUTES.has(path);
        return { href, text, kind: "site", valid, reason: valid ? undefined : `"${path}" is not an approved fixed site route.` };
      }
      return { href, text, kind: "external", valid: false, reason: "Relative links must begin with /, #, https://, mailto:, or tel:." };
    });
    const linksValid = linkAudit.every((item) => item.valid);
    return Response.json({ ok: linksValid, linksValid, linkAudit });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "The replacement package could not be audited." }, { status: 400 });
  }
}

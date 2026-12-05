"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import {
  COPILOT_IMAGE_OUTPUT_STANDARD,
  QC_TOTE_VISUAL_STANDARD,
  type ArticleImagePlan,
  type ArticlePackage,
} from "@/lib/articlePackageContract";
import {
  validateReplacementPackage,
  type PublishedArticleForReplacement,
  type ReplacementArticleSnapshot,
} from "@/lib/articleReplacementPrompt";

type LinkAudit = { href: string; text: string; valid: boolean; reason?: string };
type ApplyValues = {
  title: string;
  subtitle: string;
  category: string;
  authorName: string;
  imageUrl: string;
  readTime: string;
  metaTitle: string;
  metaDescription: string;
  facebookBlurb: string;
  contentHtml: string;
  includeTableOfContents: boolean;
};

type Props = {
  article: ReplacementArticleSnapshot & { imageUrl: string };
  publishedArticles: PublishedArticleForReplacement[];
  onApply: (values: ApplyValues) => void;
};

type SelectedImages = Record<string, File | undefined>;

const slugify = (value: string) =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

async function copyText(text: string) {
  await navigator.clipboard.writeText(text);
}

function imagePrompt(image: ArticleImagePlan) {
  const parts = [
    `Generate an image of: ${
      image.generationPrompt?.trim() ||
      image.recommendation?.trim() ||
      "a polished image for this article"
    }`,
  ];
  if (image.useQcToteVisualStandard || image.useQcToteReference) {
    parts.push(QC_TOTE_VISUAL_STANDARD);
  }
  parts.push(COPILOT_IMAGE_OUTPUT_STANDARD);
  return parts.join("\n\n");
}

function extension(file: File) {
  return file.name.split(".").pop()?.toLowerCase() || "img";
}

async function uploadImage(file: File, slug: string, slot: string) {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  const renamed = new File(
    [file],
    `${slugify(slug)}--${slugify(slot)}--${date}.${extension(file)}`,
    { type: file.type, lastModified: file.lastModified },
  );
  const data = new FormData();
  data.append("file", renamed);
  const response = await fetch("/api/admin/images", { method: "POST", body: data });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result?.url) {
    throw new Error(result?.error || "Image upload failed.");
  }
  return String(result.url);
}

function replaceMarkers(
  html: string,
  plans: ArticleImagePlan[],
  urls: Record<string, string>,
) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const map = new Map(
    plans.filter((item) => item.kind === "body").map((item) => [item.id, item]),
  );
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_COMMENT);
  const comments: Comment[] = [];
  let node = walker.nextNode();
  while (node) {
    comments.push(node as Comment);
    node = walker.nextNode();
  }

  for (const comment of comments) {
    const match = /^\s*ARTICLE_IMAGE:([a-zA-Z0-9_-]+)\s*$/.exec(comment.data);
    if (!match) continue;
    const plan = map.get(match[1]);
    const url = urls[match[1]];
    if (!plan || !url) {
      comment.remove();
      continue;
    }
    const img = doc.createElement("img");
    img.src = url;
    img.alt = plan.altText ?? "";
    img.loading = "lazy";
    img.style.cssText = `display:block;width:${plan.width ?? 75}%;max-width:100%;height:auto;margin:1.5rem auto;`;
    const paragraph = doc.createElement("p");
    paragraph.append(img);
    comment.replaceWith(paragraph);
  }
  return doc.body.innerHTML;
}

function SelectedImagePreview({ file, alt }: { file: File; alt: string }) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return url ? (
    <img
      src={url}
      alt={alt}
      className="mt-3 max-h-80 w-full rounded-lg border border-slate-200 object-contain"
    />
  ) : null;
}

export default function ArticleReplacementPackage({
  article,
  publishedArticles: _publishedArticles,
  onApply,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const imageRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [pkg, setPkg] = useState<ArticlePackage | null>(null);
  const [images, setImages] = useState<SelectedImages>({});
  const [audit, setAudit] = useState<LinkAudit[]>([]);
  const [linksValid, setLinksValid] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState("");
  const replacementEndpoint = `/api/admin/article-replacements/${encodeURIComponent(article.slug)}`;
  const replacementRequestEndpoint = `${replacementEndpoint}/request`;

  useEffect(() => {
    let cancelled = false;
    async function loadStoredReplacement() {
      try {
        const response = await fetch(replacementEndpoint, { cache: "no-store" });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || "Stored replacement package could not be loaded.");
        if (!result.articlePackage || cancelled) return;
        const stored = validateReplacementPackage(result.articlePackage, article.slug);
        const auditResponse = await fetch("/api/admin/article-replacements/audit", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ contentHtml: stored.contentHtml }),
        });
        const auditResult = await auditResponse.json().catch(() => ({}));
        if (!auditResponse.ok) {
          throw new Error(auditResult.error || "Saved replacement links could not be audited.");
        }
        if (cancelled) return;
        setPkg(stored);
        setAudit(Array.isArray(auditResult.linkAudit) ? auditResult.linkAudit : []);
        setLinksValid(auditResult.linksValid === true);
        setMessage(
          auditResult.linksValid
            ? "Saved replacement package loaded. Review images before applying."
            : "The saved replacement package has blocked internal links.",
        );
      } catch (error) {
        if (!cancelled) {
          setMessage(error instanceof Error ? error.message : "Stored replacement package could not be loaded.");
        }
      }
    }
    void loadStoredReplacement();
    return () => { cancelled = true; };
  }, [article.slug, replacementEndpoint]);

  async function copyRequest() {
    try {
      setMessage("Preparing replacement package request...");
      const response = await fetch(replacementRequestEndpoint, { cache: "no-store" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || typeof result?.request !== "string" || !result.request.trim()) {
        throw new Error(result?.error || "Replacement package request could not be generated.");
      }
      await copyText(result.request);
      setCopied("request");
      setMessage("Replacement package request copied.");
      window.setTimeout(() => setCopied(""), 1800);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not copy the replacement request.",
      );
    }
  }

  async function load(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = validateReplacementPackage(JSON.parse(await file.text()), article.slug);
      setPkg(parsed);
      setImages({});
      setBusy(true);
      const response = await fetch("/api/admin/article-replacements/audit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ contentHtml: parsed.contentHtml }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Link audit failed.");
      const nextAudit = Array.isArray(result.linkAudit) ? result.linkAudit : [];
      const nextLinksValid = result.linksValid === true;
      setAudit(nextAudit);
      setLinksValid(nextLinksValid);
      if (!nextLinksValid) {
        setMessage("Replacement package has blocked internal links.");
        return;
      }
      const saveResponse = await fetch(replacementEndpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ articlePackage: parsed }),
      });
      const saveResult = await saveResponse.json().catch(() => ({}));
      if (!saveResponse.ok) {
        throw new Error(saveResult.error || "Replacement package could not be saved.");
      }
      setMessage("Replacement package saved. This article is now Package Ready.");
    } catch (error) {
      setPkg(null);
      setAudit([]);
      setLinksValid(false);
      setMessage(error instanceof Error ? error.message : "Package could not be loaded.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function apply() {
    if (!pkg || !linksValid) return;
    setBusy(true);
    try {
      for (const plan of pkg.images ?? []) {
        if (plan.required && !images[plan.id]) {
          throw new Error(
            `Choose an image for "${plan.recommendation}" before applying the replacement.`,
          );
        }
      }

      const urls: Record<string, string> = {};
      for (const plan of pkg.images ?? []) {
        const file = images[plan.id];
        if (file) urls[plan.id] = await uploadImage(file, article.slug, plan.id);
      }

      const featured = (pkg.images ?? []).find((item) => item.kind === "featured");
      const imageUrl =
        featured && urls[featured.id] ? urls[featured.id] : article.imageUrl;
      const contentHtml = replaceMarkers(pkg.contentHtml, pkg.images ?? [], urls);

      onApply({
        title: pkg.title,
        subtitle: pkg.subtitle ?? "",
        category: pkg.category ?? "Moving Tips",
        authorName: pkg.authorName ?? "QC Tote Rental Editorial Team",
        imageUrl,
        readTime: pkg.readTime ?? "",
        metaTitle: pkg.metaTitle ?? pkg.title,
        metaDescription: pkg.metaDescription ?? pkg.subtitle ?? "",
        facebookBlurb: pkg.facebookBlurb ?? "",
        contentHtml,
        includeTableOfContents: pkg.includeTableOfContents !== false,
      });
      setPkg(null);
      setImages({});
      setMessage(
        "Replacement package applied to the editor. Review it, then use Save revised article when ready.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Replacement package could not be applied.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-violet-200 bg-violet-50 p-6">
      <h2 className="text-xl font-black">Recreate this article</h2>
      <p className="mt-1 text-sm text-slate-600">
        Generate a complete replacement package, refine its images, then apply it to this editor without saving automatically.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => void copyRequest()}
          className="rounded-lg bg-violet-700 px-4 py-2 font-bold text-white"
        >
          {copied === "request" ? "Copied" : "Copy Replacement Package Request"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={load}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="rounded-lg border border-violet-300 bg-white px-4 py-2 font-bold"
        >
          Load Replacement JSON
        </button>
      </div>

      {pkg ? (
        <div className="mt-5 space-y-4">
          <div className="rounded-xl bg-white p-4">
            <p className="font-black">{pkg.title}</p>
            <p className="text-sm text-slate-500">Slug locked to /{article.slug}</p>
          </div>

          {audit.length ? (
            <div
              className={`rounded-xl border p-4 ${
                linksValid
                  ? "border-lime-200 bg-lime-50"
                  : "border-red-200 bg-red-50"
              }`}
            >
              <p className="font-black">Internal link audit</p>
              {audit.map((item, index) => (
                <p
                  key={`${item.href}-${index}`}
                  className={`mt-1 text-sm ${
                    item.valid ? "text-lime-700" : "text-red-700"
                  }`}
                >
                  {item.valid ? "Valid" : "Blocked"}: {item.text || item.href}{" "}
                  {item.reason ? `- ${item.reason}` : ""}
                </p>
              ))}
            </div>
          ) : null}

          {(pkg.images ?? []).map((image, index) => {
            const file = images[image.id];
            return (
              <div key={image.id} className="rounded-xl border bg-white p-4">
                <p className="text-xs font-bold uppercase text-slate-500">
                  {index + 1}. {image.kind} image {image.required ? "- Required" : "- Optional"}
                </p>
                <p className="mt-2 font-bold">{image.recommendation}</p>
                <pre className="mt-3 max-h-56 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm">
                  {imagePrompt(image)}
                </pre>
                <div className="mt-3 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      void copyText(imagePrompt(image)).then(() => {
                        setCopied(image.id);
                        window.setTimeout(() => setCopied(""), 1600);
                      })
                    }
                    className="rounded-lg bg-slate-950 px-3 py-2 text-sm font-bold text-white"
                  >
                    {copied === image.id ? "Copied" : "Copy prompt"}
                  </button>
                  <input
                    ref={(element) => {
                      imageRefs.current[image.id] = element;
                    }}
                    type="file"
                    className="hidden"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(event) => {
                      const selected = event.target.files?.[0];
                      if (selected) {
                        setImages((current) => ({ ...current, [image.id]: selected }));
                      }
                      event.target.value = "";
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => imageRefs.current[image.id]?.click()}
                    className="rounded-lg border px-3 py-2 text-sm font-bold"
                  >
                    {file ? "Replace selected image" : "Upload selected image"}
                  </button>
                </div>
                {file ? (
                  <>
                    <p className="mt-2 text-sm font-semibold text-lime-700">
                      Selected: {file.name}
                    </p>
                    <SelectedImagePreview
                      file={file}
                      alt={image.altText ?? image.recommendation}
                    />
                  </>
                ) : null}
              </div>
            );
          })}

          <button
            type="button"
            disabled={busy || !linksValid}
            onClick={() => void apply()}
            className="rounded-lg bg-lime-400 px-5 py-3 font-black disabled:opacity-50"
          >
            {busy ? "Applying..." : "Apply Replacement to Editor"}
          </button>
        </div>
      ) : null}

      {message ? (
        <p className="mt-4 text-sm font-semibold text-slate-700">{message}</p>
      ) : null}
    </section>
  );
}

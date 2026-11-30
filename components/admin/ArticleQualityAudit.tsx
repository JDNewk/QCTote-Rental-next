"use client";

import { useState } from "react";
import type {
  ArticleQualityAuditItem,
  ArticleQualityAuditLevel,
  ArticleQualityAuditResult,
} from "@/lib/articleQualityAudit";

function levelStyle(level: ArticleQualityAuditLevel) {
  if (level === "PASS") return "border-lime-200 bg-lime-50 text-lime-800";
  if (level === "WARNING") return "border-amber-200 bg-amber-50 text-amber-900";
  return "border-violet-200 bg-violet-50 text-violet-900";
}

function groupItems(items: ArticleQualityAuditItem[]) {
  const groups = new Map<string, ArticleQualityAuditItem[]>();
  for (const item of items) {
    const current = groups.get(item.group) ?? [];
    current.push(item);
    groups.set(item.group, current);
  }
  return Array.from(groups.entries());
}

export default function ArticleQualityAudit({
  externalId,
}: {
  externalId: string;
}) {
  const [busy, setBusy] = useState(false);
  const [audit, setAudit] = useState<ArticleQualityAuditResult | null>(null);
  const [message, setMessage] = useState("");

  async function analyze() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(
        `/api/admin/articles/${encodeURIComponent(externalId)}/quality-audit`,
        { method: "GET", cache: "no-store" },
      );
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.audit) {
        throw new Error(result.error || "The article quality audit could not be completed.");
      }
      setAudit(result.audit as ArticleQualityAuditResult);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "The article quality audit could not be completed.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-violet-200 bg-violet-50 p-6 text-slate-950">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-violet-700">
            Pre-publication review
          </p>
          <h2 className="mt-1 text-xl font-black">Article Quality Audit</h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-700">
            Save the article first, then run an on-demand audit of the saved record.
            The audit reports deterministic warnings and keeps editorial judgments as
            Needs Review rather than assigning an arbitrary SEO score.
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => void analyze()}
          className="shrink-0 rounded-lg bg-violet-700 px-5 py-3 font-bold text-white hover:bg-violet-600 disabled:opacity-60"
        >
          {busy ? "Analyzing..." : audit ? "Analyze again" : "Analyze Article"}
        </button>
      </div>

      {audit ? (
        <div className="mt-5 space-y-5">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-lime-100 px-3 py-1 text-xs font-black uppercase tracking-wide text-lime-800">
              Pass {audit.summary.PASS}
            </span>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-black uppercase tracking-wide text-amber-900">
              Warning {audit.summary.WARNING}
            </span>
            <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-black uppercase tracking-wide text-violet-900">
              Needs Review {audit.summary.NEEDS_REVIEW}
            </span>
          </div>

          {groupItems(audit.items).map(([group, items]) => (
            <div key={group} className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="font-black text-slate-950">{group}</h3>
              <div className="mt-3 space-y-3">
                {items.map((item) => (
                  <div key={item.id} className={`rounded-lg border p-3 ${levelStyle(item.level)}`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-white px-2 py-1 text-[11px] font-black uppercase tracking-wide">
                        {item.level.replace("_", " ")}
                      </span>
                      <p className="font-black">{item.title}</p>
                    </div>
                    <p className="mt-2 text-sm leading-6">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {message ? (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
          {message}
        </p>
      ) : null}
    </section>
  );
}

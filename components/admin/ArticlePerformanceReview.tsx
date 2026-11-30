"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { SearchEvidenceSnapshot } from "@/lib/searchEvidenceSnapshot";
import type { EvidenceComparison } from "@/lib/articlePerformanceReview";

type Props = {
  externalId: string;
  title: string;
  slug: string;
  publishedAt: string;
  lastReviewedAt: string | null;
  initialSnapshot: SearchEvidenceSnapshot | null;
  initialPhrases?: string[];
};

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function defaultStart() {
  const date = new Date();
  date.setMonth(date.getMonth() - 3);
  return isoDate(date);
}

function formatNumber(value: number | null, digits = 0) {
  return value === null ? "Not available" : value.toFixed(digits);
}

export default function ArticlePerformanceReview({
  externalId,
  title,
  slug,
  publishedAt,
  lastReviewedAt,
  initialSnapshot,
  initialPhrases = [],
}: Props) {
  const router = useRouter();
  const [phrasesText, setPhrasesText] = useState(
    initialSnapshot?.phrases.join("\n") || initialPhrases.join("\n"),
  );
  const [startDate, setStartDate] = useState(
    initialSnapshot?.startDate ?? defaultStart(),
  );
  const [endDate, setEndDate] = useState(
    initialSnapshot?.endDate ?? isoDate(new Date()),
  );
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [comparison, setComparison] = useState<EvidenceComparison | null>(null);
  const [busy, setBusy] = useState<"refresh" | "complete" | "research" | null>(null);
  const [message, setMessage] = useState("");
  const endpoint = `/api/admin/articles/${encodeURIComponent(externalId)}/performance-review`;
  const phrases = useMemo(
    () => phrasesText.split(/\r?\n/).map((value) => value.trim()).filter(Boolean),
    [phrasesText],
  );

  async function refreshEvidence() {
    setBusy("refresh");
    setMessage("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ startDate, endDate, phrases }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Search evidence could not be refreshed.");
      setSnapshot(result.snapshot);
      setComparison(result.comparison);
      setMessage("Search Console evidence refreshed and preserved as a new historical snapshot.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Search evidence could not be refreshed.");
    } finally {
      setBusy(null);
    }
  }

  async function completeReview() {
    setBusy("complete");
    setMessage("");
    try {
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "complete" }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "The performance review could not be completed.");
      setMessage("Performance review completed. The next review is due in six months.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The performance review could not be completed.");
    } finally {
      setBusy(null);
    }
  }

  async function startOpportunityReview() {
    setBusy("research");
    setMessage("");
    try {
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "startOpportunityReview" }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Opportunity review could not be started.");
      setMessage("Opportunity Brief reopened for research and human review. Return to the Publishing Calendar to continue.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Opportunity review could not be started.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="rounded-2xl border border-violet-200 bg-violet-50 p-6 shadow-sm">
      <p className="text-sm font-bold uppercase tracking-widest text-violet-700">Six-month performance review</p>
      <h1 className="mt-1 text-2xl font-black text-slate-950">{title}</h1>
      <p className="mt-1 text-sm text-slate-600">/{slug}</p>
      <p className="mt-3 text-sm text-slate-700">
        Published: {new Date(publishedAt).toLocaleString()} · Last reviewed: {lastReviewedAt ? new Date(lastReviewedAt).toLocaleString() : "Never"}
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="text-sm font-bold text-slate-700">
          Search Console phrases, one per line
          <textarea
            value={phrasesText}
            onChange={(event) => setPhrasesText(event.target.value)}
            className="mt-2 min-h-40 w-full rounded-lg border border-slate-300 bg-white p-3 font-normal text-slate-950"
            placeholder="Enter phrases from the prior snapshot, approved brief, or current review."
          />
        </label>
        <div className="grid content-start gap-4 sm:grid-cols-2">
          <label className="text-sm font-bold text-slate-700">
            Start date
            <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2" />
          </label>
          <label className="text-sm font-bold text-slate-700">
            End date
            <input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2" />
          </label>
          <button type="button" disabled={busy !== null || !phrases.length} onClick={() => void refreshEvidence()} className="rounded-lg bg-blue-700 px-4 py-3 font-bold text-white disabled:opacity-60 sm:col-span-2">
            {busy === "refresh" ? "Refreshing..." : "Refresh Search Evidence"}
          </button>
        </div>
      </div>

      {snapshot ? (
        <div className="mt-5 rounded-xl border border-violet-200 bg-white p-4 text-sm text-slate-700">
          <p className="font-black text-slate-950">Latest saved snapshot</p>
          <p className="mt-1">{snapshot.startDate} through {snapshot.endDate} · {snapshot.rows.length} query/page row(s)</p>
        </div>
      ) : null}

      {comparison ? (
        <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4">
          <p className="font-black text-slate-950">Evidence comparison</p>
          <p className="mt-2 text-sm font-semibold text-blue-900">{comparison.summary}</p>
          <div className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
            <p>Current impressions: {comparison.current.impressions}</p>
            <p>Impressions change: {formatNumber(comparison.impressionsChange)}</p>
            <p>Current clicks: {comparison.current.clicks}</p>
            <p>Clicks change: {formatNumber(comparison.clicksChange)}</p>
            <p>Current CTR: {(comparison.current.ctr * 100).toFixed(2)}%</p>
            <p>CTR change: {comparison.ctrChange === null ? "Not available" : `${(comparison.ctrChange * 100).toFixed(2)} points`}</p>
            <p>Current average position: {formatNumber(comparison.current.averagePosition, 2)}</p>
            <p>Position change: {formatNumber(comparison.positionChange, 2)}</p>
          </div>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" disabled={busy !== null} onClick={() => void completeReview()} className="rounded-lg bg-lime-400 px-4 py-2 font-black text-slate-950 disabled:opacity-60">
          {busy === "complete" ? "Completing..." : "Complete Review · Continue Monitoring"}
        </button>
        <button type="button" disabled={busy !== null} onClick={() => void startOpportunityReview()} className="rounded-lg bg-violet-700 px-4 py-2 font-bold text-white disabled:opacity-60">
          {busy === "research" ? "Starting..." : "Start Opportunity Review"}
        </button>
      </div>

      {message ? <p className="mt-4 text-sm font-semibold text-slate-700">{message}</p> : null}
    </section>
  );
}

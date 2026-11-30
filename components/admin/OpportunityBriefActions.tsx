"use client";

import { ChangeEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import CopyOpportunityBriefRequestButton from "@/components/admin/CopyOpportunityBriefRequestButton";
import { editorialCalendar } from "@/config/editorialCalendar";
import { buildOpportunityBriefRevisionRequest } from "@/lib/opportunityBriefRevisionPrompt";
import type { OpportunityBrief } from "@/lib/opportunityBriefContract";
import type { SearchEvidenceSnapshot } from "@/lib/searchEvidenceSnapshot";
import type { OpportunityBriefContentReference } from "@/config/opportunityBriefResearchContext";

type Props = {
  planSlug: string;
  request: string;
  evidenceSnapshot?: SearchEvidenceSnapshot | null;
  publishedArticles?: OpportunityBriefContentReference[];
  initialStored?: {
    status: "LOADED" | "APPROVED";
    brief: OpportunityBrief;
  } | null;
};

async function copyText(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.append(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  return copied;
}

function List({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <p className="font-black text-slate-950">{title}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
        {items.map((item, index) => (
          <li key={`${title}-${index}`}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function metric(value: number | null) {
  return value === null ? "Not available" : String(value);
}

export default function OpportunityBriefActions({
  planSlug,
  request,
  evidenceSnapshot = null,
  publishedArticles = [],
  initialStored = null,
}: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [stored, setStored] = useState(initialStored);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [reviewNotes, setReviewNotes] = useState("");
  const [revisionCopied, setRevisionCopied] = useState(false);
  const endpoint = `/api/admin/opportunity-briefs/${encodeURIComponent(planSlug)}`;
  const calendarItem = editorialCalendar.find((item) => item.slug === planSlug);

  async function load(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setBusy(true);
    setMessage("");

    try {
      const brief = JSON.parse(await file.text());
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ brief }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || "The Opportunity Brief could not be loaded.");
      }

      setStored({ status: "LOADED", brief: result.brief });
      setReviewNotes("");
      setRevisionCopied(false);
      setMessage("Revised Opportunity Brief loaded successfully. It is awaiting human approval.");
    } catch (error) {
      const detail = error instanceof Error ? error.message : "The Opportunity Brief could not be loaded.";
      setMessage(`Revised brief not loaded: ${detail} Existing loaded brief was not changed.`);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function approve() {
    if (!stored || stored.status !== "LOADED") return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "approve" }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "The Opportunity Brief could not be approved.");
      setStored({ status: "APPROVED", brief: result.brief });
      setMessage("Opportunity Brief approved.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The Opportunity Brief could not be approved.");
    } finally {
      setBusy(false);
    }
  }

  async function reopen() {
    if (!stored || stored.status !== "APPROVED") return;
    if (!window.confirm("Reopen this approved Opportunity Brief for revision? Package creation will be paused until the brief is approved again.")) return;

    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "reopen" }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "The Opportunity Brief could not be reopened.");
      setStored({ status: "LOADED", brief: result.brief });
      setMessage("Opportunity Brief reopened for revision.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The Opportunity Brief could not be reopened.");
    } finally {
      setBusy(false);
    }
  }

  async function copyRevisionRequest() {
    if (!stored || stored.status !== "LOADED" || !calendarItem) return;

    const automatic = evidenceSnapshot
      ? "Use the saved Admin Search Console evidence snapshot as observed evidence. Preserve its property, date range, tested phrases, returned rows, and metrics exactly. Treat zero returned rows as valid observed evidence, do not invent Search Console support, and reassess the recommendation and priority in light of the saved evidence."
      : "Reassess the loaded brief using the supplied durable research context and available evidence. Do not invent unavailable evidence.";

    const noteParts = [automatic, reviewNotes.trim()].filter(Boolean);
    const notes = noteParts.join("\n\n");

    const revisionRequest = buildOpportunityBriefRevisionRequest({
      item: calendarItem,
      brief: stored.brief,
      reviewNotes: notes,
      evidenceSnapshot,
      publishedArticles,
    });
    const copied = await copyText(revisionRequest);
    if (!copied) {
      setMessage("The revision request could not be copied.");
      return;
    }
    setRevisionCopied(true);
    setMessage("Revision request copied. Load the replacement JSON here when it is ready.");
  }

  async function reject() {
    if (!stored || stored.status !== "LOADED") return;
    if (!window.confirm("Reject this loaded Opportunity Brief? The calendar opportunity will return to Needs Opportunity Brief.")) return;

    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(endpoint, { method: "DELETE" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "The Opportunity Brief could not be rejected.");
      setStored(null);
      setReviewNotes("");
      setRevisionCopied(false);
      setMessage("Loaded Opportunity Brief rejected. The opportunity still needs a brief.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The Opportunity Brief could not be rejected.");
    } finally {
      setBusy(false);
    }
  }

  const brief = stored?.brief;

  return (
    <div className="w-full space-y-3 md:max-w-2xl">
      {!stored ? (
        <div className="flex flex-wrap gap-3 md:justify-end">
          <CopyOpportunityBriefRequestButton request={request} />
          <button type="button" onClick={() => inputRef.current?.click()} disabled={busy} className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">
            Load Opportunity Brief
          </button>
        </div>
      ) : null}

      <input ref={inputRef} type="file" accept="application/json,.json" className="hidden" disabled={busy} onChange={load} />

      {message ? (
        <div className={`rounded-lg border p-3 text-sm font-semibold ${message.startsWith("Revised brief not loaded:") ? "border-red-300 bg-red-50 text-red-800" : "border-slate-300 bg-white text-slate-700"}`}>
          {message}
        </div>
      ) : null}

      {brief ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-left">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">{stored?.status === "APPROVED" ? "Approved Opportunity Brief" : "Loaded for human review"}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold">{brief.priority}</span>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold">{brief.recommendedAction}</span>
          </div>

          <p className="mt-4 font-black text-slate-950">Primary search intent</p>
          <p className="mt-1 text-sm text-slate-700">{brief.primarySearchIntent}</p>
          <p className="mt-4 font-black text-slate-950">Business relevance</p>
          <p className="mt-1 text-sm text-slate-700">{brief.businessRelevance}</p>

          <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
            <p className="font-black text-slate-950">Exact-URL evidence</p>
            <p className="mt-1 text-sm text-slate-700">Status: {brief.exactUrlEvidence.status}</p>
            <p className="text-sm text-slate-700">URL: {brief.exactUrlEvidence.url || "None"}</p>
            <p className="text-sm text-slate-700">Impressions: {metric(brief.exactUrlEvidence.impressions)} · Clicks: {metric(brief.exactUrlEvidence.clicks)} · Average position: {metric(brief.exactUrlEvidence.averagePosition)}</p>
            <p className="mt-1 text-sm text-slate-600">{brief.exactUrlEvidence.notes}</p>
          </div>

          <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
            <p className="font-black text-slate-950">Search Console evidence</p>
            <p className="mt-1 text-sm text-slate-700">Status: {brief.searchConsoleEvidence.status}</p>
            <p className="text-sm text-slate-700">Source: {brief.searchConsoleEvidence.source || "Not available"}</p>
            <p className="text-sm text-slate-700">Date range: {brief.searchConsoleEvidence.dateRange || "Not available"}</p>
            <div className="mt-3 space-y-3">
              <List title="Observed queries" items={brief.searchConsoleEvidence.observedQueries} />
              <List title="Relevant pages" items={brief.searchConsoleEvidence.relevantPages} />
              <List title="Findings" items={brief.searchConsoleEvidence.findings} />
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
            <p className="font-black text-slate-950">Google Trends evidence</p>
            <p className="mt-1 text-sm text-slate-700">Status: {brief.googleTrendsEvidence.status}</p>
            <p className="text-sm text-slate-700">Geography: {brief.googleTrendsEvidence.geography || "Not available"}</p>
            <p className="text-sm text-slate-700">Date range: {brief.googleTrendsEvidence.dateRange || "Not available"}</p>
            <div className="mt-3 space-y-3">
              <List title="Terms" items={brief.googleTrendsEvidence.terms} />
              <List title="Findings" items={brief.googleTrendsEvidence.findings} />
            </div>
          </div>

          <p className="mt-4 font-black text-slate-950">Recommended angle</p>
          <p className="mt-1 text-sm text-slate-700">{brief.recommendedAngle}</p>
          <div className="mt-4 space-y-4">
            <List title="Search landscape" items={brief.searchLandscape} />
            <List title="Content gaps" items={brief.contentGaps} />
            <List title="Important sub-intents" items={brief.importantSubIntents} />
            <List title="Service-mismatch cautions" items={brief.serviceMismatchCautions} />
            <List title="Internal-link opportunities" items={brief.internalLinkOpportunities} />
            <List title="Measurement plan" items={brief.measurementPlan} />
          </div>

          {stored?.status === "APPROVED" ? (
            <button type="button" disabled={busy} onClick={() => void reopen()} className="mt-5 rounded-lg border border-blue-300 bg-white px-4 py-2 text-sm font-bold text-blue-800 disabled:opacity-60">
              Reopen for Revision
            </button>
          ) : null}

          {stored?.status === "LOADED" ? (
            <div className="mt-5 space-y-4 border-t border-emerald-200 pt-5">
              <label className="block">
                <span className="font-black text-slate-950">Review notes / required changes (optional)</span>
                <textarea value={reviewNotes} onChange={(event) => { setReviewNotes(event.target.value); setRevisionCopied(false); }} className="mt-2 min-h-28 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-950" placeholder="Add any additional concerns. Saved Search Console evidence is included automatically when available." />
              </label>
              <div className="flex flex-wrap gap-3">
                <button type="button" disabled={busy} onClick={() => void approve()} className="rounded-lg bg-lime-400 px-4 py-2 text-sm font-black text-slate-950 disabled:opacity-60">{busy ? "Working..." : "Approve Opportunity Brief"}</button>
                <button type="button" disabled={busy} onClick={() => void copyRevisionRequest()} className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{revisionCopied ? "Revision Request Copied" : "Copy Revision Request"}</button>
                <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 disabled:opacity-60">Load Revised Brief</button>
                <button type="button" disabled={busy} onClick={() => void reject()} className="rounded-lg bg-red-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">Reject Brief</button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

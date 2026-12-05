"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import CopyOpportunityBriefRequestButton from "@/components/admin/CopyOpportunityBriefRequestButton";
import { editorialCalendar } from "@/config/editorialCalendar";
import type { OpportunityBriefContentReference } from "@/config/opportunityBriefResearchContext";
import type { ExternalResourceReview } from "@/lib/externalResourceReviewStore";
import type { OpportunityBrief } from "@/lib/opportunityBriefContract";
import { buildOpportunityBriefRevisionRequest } from "@/lib/opportunityBriefRevisionPrompt";
import type { SearchEvidenceSnapshot } from "@/lib/searchEvidenceSnapshot";

type Stored = { status: "LOADED" | "APPROVED"; brief: OpportunityBrief };
type Props = {
  planSlug: string;
  request: string;
  evidenceSnapshot?: SearchEvidenceSnapshot | null;
  publishedArticles?: OpportunityBriefContentReference[];
  initialStored?: Stored | null;
};

type ApiResult = {
  error?: string;
  stored?: Stored | null;
  resourceReview?: ExternalResourceReview[];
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
  return <div><p className="font-black text-slate-950">{title}</p><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">{items.map((item, index) => <li key={`${title}-${index}`}>{item}</li>)}</ul></div>;
}

function badge(status: string) {
  if (status === "APPROVED") return "bg-lime-100 text-lime-900";
  if (status === "REJECTED") return "bg-red-100 text-red-900";
  return "bg-amber-100 text-amber-900";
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
  const [stored, setStored] = useState<Stored | null>(initialStored);
  const [resourceReview, setResourceReview] = useState<ExternalResourceReview[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [reviewNotes, setReviewNotes] = useState("");
  const [decisionNotes, setDecisionNotes] = useState<Record<string, string>>({});
  const endpoint = `/api/admin/opportunity-briefs/${encodeURIComponent(planSlug)}`;
  const calendarItem = editorialCalendar.find((item) => item.slug === planSlug);

  function applyResult(result: ApiResult) {
    setStored(result.stored ?? null);
    setResourceReview(result.resourceReview ?? []);
  }

  useEffect(() => {
    if (!initialStored) return;
    void fetch(endpoint, { cache: "no-store" })
      .then((response) => response.json())
      .then((result: ApiResult) => applyResult(result))
      .catch(() => setMessage("External-resource review details could not be loaded."));
  }, [endpoint, initialStored]);

  async function sendPatch(body: Record<string, unknown>, success: string) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json() as ApiResult;
      if (!response.ok) throw new Error(result.error || "The update could not be saved.");
      applyResult(result);
      setMessage(success);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The update could not be saved.");
    } finally {
      setBusy(false);
    }
  }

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
      const result = await response.json() as ApiResult;
      if (!response.ok) throw new Error(result.error || "The Opportunity Brief could not be loaded.");
      applyResult(result);
      setMessage("Opportunity Brief loaded. Review every proposed source and exact resource before approval.");
    } catch (error) {
      setMessage(`Revised brief not loaded: ${error instanceof Error ? error.message : "The Opportunity Brief could not be loaded."} Existing loaded brief was not changed.`);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function copyRevisionRequest() {
    if (!stored || stored.status !== "LOADED" || !calendarItem) return;
    const automatic = evidenceSnapshot
      ? "Use the saved Admin Search Console evidence exactly as supplied. Preserve zero returned rows as valid observed evidence and do not invent support."
      : "Reassess the loaded brief using the supplied context and available evidence. Do not invent unavailable evidence.";
    const revisionRequest = buildOpportunityBriefRevisionRequest({
      item: calendarItem,
      brief: stored.brief,
      reviewNotes: [automatic, reviewNotes.trim()].filter(Boolean).join("\n\n"),
      evidenceSnapshot,
      publishedArticles,
    });
    setMessage(await copyText(revisionRequest) ? "Revision request copied." : "The revision request could not be copied.");
  }

  async function rejectBrief() {
    if (!window.confirm("Reject this loaded Opportunity Brief?")) return;
    setBusy(true);
    try {
      const response = await fetch(endpoint, { method: "DELETE" });
      const result = await response.json() as ApiResult;
      if (!response.ok) throw new Error(result.error || "The brief could not be rejected.");
      setStored(null);
      setResourceReview([]);
      setMessage("Loaded Opportunity Brief rejected.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The brief could not be rejected.");
    } finally {
      setBusy(false);
    }
  }

  const brief = stored?.brief;
  const unresolved = resourceReview.filter((item) => item.source.status === "PENDING" || item.status === "PENDING").length;

  return <div className="w-full space-y-3 md:max-w-3xl">
    {!stored ? <div className="flex flex-wrap gap-3 md:justify-end"><CopyOpportunityBriefRequestButton request={request} /><button type="button" onClick={() => inputRef.current?.click()} disabled={busy} className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">Load Opportunity Brief</button></div> : null}
    <input ref={inputRef} type="file" accept="application/json,.json" className="hidden" disabled={busy} onChange={load} />
    {message ? <div className={`rounded-lg border p-3 text-sm font-semibold ${message.startsWith("Revised brief not loaded:") ? "border-red-300 bg-red-50 text-red-800" : "border-slate-300 bg-white text-slate-700"}`}>{message}</div> : null}
    {brief ? <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-left">
      <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">{stored?.status === "APPROVED" ? "Approved Opportunity Brief" : "Loaded for human review"}</p>
      <div className="mt-3 flex flex-wrap gap-2"><span className="rounded-full bg-white px-3 py-1 text-xs font-bold">{brief.priority}</span><span className="rounded-full bg-white px-3 py-1 text-xs font-bold">{brief.recommendedAction}</span></div>
      <p className="mt-4 font-black text-slate-950">Primary search intent</p><p className="mt-1 text-sm text-slate-700">{brief.primarySearchIntent}</p>
      <p className="mt-4 font-black text-slate-950">Business relevance</p><p className="mt-1 text-sm text-slate-700">{brief.businessRelevance}</p>
      <p className="mt-4 font-black text-slate-950">Recommended angle</p><p className="mt-1 text-sm text-slate-700">{brief.recommendedAngle}</p>
      <div className="mt-4 space-y-4"><List title="Search landscape" items={brief.searchLandscape} /><List title="Content gaps" items={brief.contentGaps} /><List title="Important sub-intents" items={brief.importantSubIntents} /><List title="Service-mismatch cautions" items={brief.serviceMismatchCautions} /><List title="Internal-link opportunities" items={brief.internalLinkOpportunities} /><List title="Measurement plan" items={brief.measurementPlan} /></div>

      <div className="mt-6 border-t border-emerald-200 pt-5">
        <p className="font-black text-slate-950">Proposed external resources</p>
        <p className="mt-1 text-sm text-slate-700">Source approval is durable. Exact-resource approval applies only to the listed URL and purpose.</p>
        {!resourceReview.length ? <p className="mt-3 rounded-lg bg-white p-3 text-sm text-slate-700">No external resources were proposed. This is valid.</p> : null}
        <div className="mt-4 space-y-4">{resourceReview.map((item) => <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-2"><p className="font-black text-slate-950">{item.organization}</p><span className={`rounded-full px-2 py-1 text-xs font-bold ${badge(item.source.status)}`}>Source: {item.source.status}</span><span className={`rounded-full px-2 py-1 text-xs font-bold ${badge(item.status)}`}>Resource: {item.status}</span></div>
          <p className="mt-2 text-sm font-bold text-slate-900">{item.resource}</p>
          <a href={item.url} target="_blank" rel="noreferrer" className="mt-1 block break-all text-sm font-semibold text-blue-700 underline">{item.url}</a>
          <p className="mt-2 text-sm text-slate-700"><strong>Purpose:</strong> {item.purpose}</p>
          <p className="mt-1 text-sm text-slate-700"><strong>Applicability/cautions:</strong> {item.applicabilityCautions}</p>
          <p className="mt-1 text-sm text-slate-700"><strong>Verified {item.verifiedDate}:</strong> {item.verificationNotes}</p>
          {stored?.status === "LOADED" ? <>
            <textarea value={decisionNotes[item.id] ?? ""} onChange={(event) => setDecisionNotes((current) => ({ ...current, [item.id]: event.target.value }))} className="mt-3 min-h-20 w-full rounded-lg border border-slate-300 p-2 text-sm" placeholder="Decision note, especially why a source or exact link is not applicable" />
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" disabled={busy} onClick={() => void sendPatch({ action: "approve-source", sourceId: item.source.id, notes: decisionNotes[item.id] ?? "" }, "Source approved for future research.")} className="rounded-lg bg-lime-300 px-3 py-2 text-xs font-black text-slate-950">Approve Source</button>
              <button type="button" disabled={busy} onClick={() => void sendPatch({ action: "reject-source", sourceId: item.source.id, notes: decisionNotes[item.id] ?? "" }, "Source rejected.")} className="rounded-lg border border-red-300 px-3 py-2 text-xs font-bold text-red-800">Reject Source</button>
              <button type="button" disabled={busy} onClick={() => void sendPatch({ action: "approve-resource", resourceId: item.id, notes: decisionNotes[item.id] ?? "" }, "Exact resource approved for this article and purpose.")} className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white">Approve Exact Resource</button>
              <button type="button" disabled={busy} onClick={() => void sendPatch({ action: "reject-resource", resourceId: item.id, notes: decisionNotes[item.id] ?? "" }, "Exact resource rejected; the decision was retained.")} className="rounded-lg border border-red-300 px-3 py-2 text-xs font-bold text-red-800">Reject Exact Resource</button>
            </div>
          </> : null}
        </div>)}</div>
      </div>

      {stored?.status === "APPROVED" ? <button type="button" disabled={busy} onClick={() => void sendPatch({ action: "reopen" }, "Opportunity Brief reopened for revision.")} className="mt-5 rounded-lg border border-blue-300 bg-white px-4 py-2 text-sm font-bold text-blue-800">Reopen for Revision</button> : null}
      {stored?.status === "LOADED" ? <div className="mt-5 space-y-4 border-t border-emerald-200 pt-5">
        {unresolved ? <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm font-semibold text-amber-900">{unresolved} proposed resource decision(s) remain unresolved. Resolve both the source and exact resource before approving the brief.</p> : null}
        <label className="block"><span className="font-black text-slate-950">Review notes / required changes (optional)</span><textarea value={reviewNotes} onChange={(event) => setReviewNotes(event.target.value)} className="mt-2 min-h-28 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm" /></label>
        <div className="flex flex-wrap gap-3"><button type="button" disabled={busy || unresolved > 0} onClick={() => void sendPatch({ action: "approve" }, "Opportunity Brief approved.")} className="rounded-lg bg-lime-400 px-4 py-2 text-sm font-black text-slate-950 disabled:opacity-50">Approve Opportunity Brief</button><button type="button" disabled={busy || !calendarItem} onClick={() => void copyRevisionRequest()} className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Copy Revision Request</button><button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold">Load Revised Brief</button><button type="button" disabled={busy} onClick={() => void rejectBrief()} className="rounded-lg bg-red-700 px-4 py-2 text-sm font-bold text-white">Reject Brief</button></div>
      </div> : null}
    </div> : null}
  </div>;
}

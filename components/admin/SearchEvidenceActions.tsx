"use client";
import { useState } from "react";
import type { SearchEvidenceSnapshot } from "@/lib/searchEvidenceSnapshot";

function monthsAgoISO(months: number) { const d = new Date(); d.setMonth(d.getMonth() - months); return d.toISOString().slice(0, 10); }
function todayISO() { return new Date().toISOString().slice(0, 10); }

export default function SearchEvidenceActions({ planSlug, initialSnapshot, initialPhrases }: { planSlug: string; initialSnapshot?: SearchEvidenceSnapshot | null; initialPhrases: string[] }) {
  const [snapshot, setSnapshot] = useState(initialSnapshot ?? null);
  const [phrasesText, setPhrasesText] = useState((snapshot?.phrases?.length ? snapshot.phrases : initialPhrases).join("\n"));
  const [startDate, setStartDate] = useState(snapshot?.startDate ?? monthsAgoISO(3));
  const [endDate, setEndDate] = useState(snapshot?.endDate ?? todayISO());
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  async function gather() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/admin/search-console/evidence/${encodeURIComponent(planSlug)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ startDate, endDate, phrases: phrasesText.split(/\r?\n/).map((x) => x.trim()).filter(Boolean) }) });
      const result = await response.json().catch(() => ({})); if (!response.ok) throw new Error(result.error || "Search evidence could not be gathered.");
      setSnapshot(result.snapshot); setMessage("Search Console evidence snapshot saved.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Search evidence could not be gathered."); } finally { setBusy(false); }
  }
  return <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-left">
    <p className="text-xs font-bold uppercase tracking-widest text-blue-700">Search Console evidence</p>
    <label className="mt-3 block text-sm font-bold text-slate-800">Topic phrases, one per line<textarea value={phrasesText} onChange={(e) => setPhrasesText(e.target.value)} className="mt-2 min-h-24 w-full rounded-lg border border-slate-300 bg-white p-3 font-normal"/></label>
    <div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="text-sm font-bold">Start date<input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-1 block w-full rounded-lg border p-2 font-normal"/></label><label className="text-sm font-bold">End date<input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="mt-1 block w-full rounded-lg border p-2 font-normal"/></label></div>
    <button type="button" disabled={busy} onClick={() => void gather()} className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{busy ? "Gathering..." : snapshot ? "Refresh Search Evidence" : "Gather Search Evidence"}</button>
    {snapshot ? <div className="mt-4 rounded-lg bg-white p-3 text-sm"><p className="font-black">Saved evidence snapshot</p><p className="mt-1 text-slate-600">{snapshot.startDate} through {snapshot.endDate} · {snapshot.rows.length} returned query/page rows</p>{snapshot.rows.length ? <ul className="mt-3 max-h-64 space-y-2 overflow-auto">{snapshot.rows.slice(0, 25).map((row, i) => <li key={`${row.phrase}-${row.query}-${row.page}-${i}`} className="rounded bg-slate-50 p-2"><span className="font-bold">{row.query}</span><span className="block break-all text-slate-600">{row.page}</span><span className="block text-slate-600">{row.impressions} impressions · {row.clicks} clicks · {(row.ctr*100).toFixed(2)}% CTR · position {row.position.toFixed(2)} · phrase: {row.phrase}</span></li>)}</ul> : <p className="mt-2 text-amber-800">No matching rows were returned.</p>}</div> : null}
    {message ? <p className="mt-3 text-sm font-semibold text-slate-700">{message}</p> : null}
  </div>;
}

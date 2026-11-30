"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type SearchConsoleSite = {
  siteUrl: string;
  permissionLevel: string;
};

export default function SearchConsoleConnectCard() {
  const [credentialsConfigured, setCredentialsConfigured] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [sites, setSites] = useState<SearchConsoleSite[] | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function loadStatus() {
      try {
        const response = await fetch("/api/admin/search-console/status", { cache: "no-store" });
        const result = await response.json().catch(() => ({}));
        if (!cancelled) setCredentialsConfigured(response.ok && result.credentialsConfigured === true);
      } catch {
        if (!cancelled) setCredentialsConfigured(false);
      }
    }
    void loadStatus();
    return () => { cancelled = true; };
  }, []);

  async function verifyPropertyAccess() {
    setBusy(true);
    setMessage("");
    setSites(null);

    try {
      const response = await fetch("/api/admin/search-console/sites", {
        method: "GET",
        cache: "no-store",
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || "Search Console property access could not be verified.");
      }
      setSites(Array.isArray(result.sites) ? result.sites : []);
      setMessage("Search Console property access verified.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Search Console property access could not be verified.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-8 rounded-2xl border border-blue-200 bg-blue-50 p-6 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-blue-700">
            Search evidence
          </p>
          <h2 className="mt-1 text-xl font-black text-slate-950">
            Google Search Console
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-700">
            {credentialsConfigured === true
              ? "Search Console credentials are configured for server-side, read-only access. Property verification is user-triggered; no polling or scheduled work is enabled."
              : credentialsConfigured === false
                ? "Connect the Admin with read-only Search Console access. Evidence retrieval will remain user-triggered; this connection does not start polling or scheduled work."
                : "Checking Search Console credential configuration... Evidence retrieval will remain user-triggered; this connection does not start polling or scheduled work."}
          </p>
        </div>

        {credentialsConfigured === true ? (
          <div className="flex shrink-0 flex-col gap-2 sm:items-end">
            <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-5 py-3 text-center font-bold text-emerald-800">
              Credentials configured
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => void verifyPropertyAccess()}
              className="rounded-lg bg-blue-700 px-5 py-3 text-center font-bold text-white hover:bg-blue-600 disabled:opacity-60"
            >
              {busy ? "Verifying..." : "Verify property access"}
            </button>
          </div>
        ) : credentialsConfigured === false ? (
          <Link
            href="/api/admin/search-console/oauth/start"
            className="shrink-0 rounded-lg bg-blue-700 px-5 py-3 text-center font-bold text-white hover:bg-blue-600"
          >
            Connect Search Console
          </Link>
        ) : (
          <div className="shrink-0 rounded-lg border border-slate-300 bg-white px-5 py-3 text-center font-bold text-slate-600">
            Checking configuration...
          </div>
        )}
      </div>

      {sites ? (
        <div className="mt-5 rounded-xl border border-blue-200 bg-white p-4">
          <p className="font-black text-slate-950">Accessible Search Console properties</p>
          {sites.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {sites.map((site) => (
                <li key={site.siteUrl} className="rounded-lg bg-slate-50 p-3">
                  <span className="block break-all font-bold text-slate-950">
                    {site.siteUrl}
                  </span>
                  <span className="mt-1 block text-slate-600">
                    Permission: {site.permissionLevel || "Not reported"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-amber-800">
              Google returned no Search Console properties for this account.
            </p>
          )}
        </div>
      ) : null}

      {message ? (
        <p className="mt-4 text-sm font-semibold text-slate-700">{message}</p>
      ) : null}
    </section>
  );
}

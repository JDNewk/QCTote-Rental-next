"use client";

import { useState } from "react";

export default function CopyRecoveryPackageRequestButton({ request }: { request: string }) {
  const [copied, setCopied] = useState(false);

  async function copyRequest() {
    await navigator.clipboard.writeText(request);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={() => void copyRequest()}
      className="rounded-lg border border-violet-300 bg-violet-50 px-4 py-2 text-sm font-bold text-violet-800 hover:border-violet-500"
    >
      {copied ? "Recovery Request Copied" : "Copy Recovery Package Request"}
    </button>
  );
}

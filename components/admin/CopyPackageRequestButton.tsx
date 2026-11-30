"use client";

import { useState } from "react";

type Props = {
  request: string;
};

export default function CopyPackageRequestButton({ request }: Props) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  async function copyRequest() {
    setStatus("idle");

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(request);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = request;
        textArea.setAttribute("readonly", "");
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        textArea.style.top = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        const copied = document.execCommand("copy");
        document.body.removeChild(textArea);

        if (!copied) {
          throw new Error("Clipboard copy was not completed.");
        }
      }

      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 2500);
    } catch (error) {
      console.error("Could not copy the package request:", error);
      setStatus("error");
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={copyRequest}
        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:border-lime-500"
      >
        {status === "copied" ? "Copied Package Request" : "Copy Package Request"}
      </button>
      <p
        aria-live="polite"
        className={`mt-2 text-left text-xs font-semibold ${
          status === "error" ? "text-red-700" : "text-slate-600"
        }`}
      >
        {status === "copied"
          ? "The package request is ready to paste."
          : status === "error"
            ? "Could not copy the request. Check the browser console for details."
            : ""}
      </p>
    </div>
  );
}

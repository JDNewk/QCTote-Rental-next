"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

type FacebookPostStatus =
  | "NOT_REQUESTED"
  | "PENDING"
  | "POSTED"
  | "FAILED"
  | "REMOVED";

type Props = {
  externalId: string;
  publicationState: "Draft" | "Scheduled" | "Published";
  facebookBlurb: string | null;
  facebookPostingEnabled: boolean;
  facebookPostStatus: FacebookPostStatus;
  facebookPostUrl: string | null;
  facebookPostError: string | null;
};

const statusLabel: Record<FacebookPostStatus, string> = {
  NOT_REQUESTED: "Not requested",
  PENDING: "Pending",
  POSTED: "Posted",
  FAILED: "Failed",
  REMOVED: "Removed",
};

function statusClass(status: FacebookPostStatus) {
  if (status === "PENDING") return "bg-amber-100 text-amber-800";
  if (status === "POSTED") return "bg-blue-100 text-blue-800";
  if (status === "FAILED") return "bg-red-100 text-red-800";
  if (status === "REMOVED") return "bg-slate-200 text-slate-700";
  return "bg-slate-100 text-slate-600";
}

export default function CalendarArticleActions({
  externalId,
  publicationState,
  facebookBlurb,
  facebookPostingEnabled,
  facebookPostStatus,
  facebookPostUrl,
  facebookPostError,
}: Props) {
  const router = useRouter();
  const [facebookEnabled, setFacebookEnabled] = useState(
    facebookPostingEnabled,
  );
  const [currentFacebookStatus, setCurrentFacebookStatus] = useState(
    facebookPostStatus,
  );
  const [busyAction, setBusyAction] = useState<"publish" | "facebook" | null>(
    null,
  );
  const [message, setMessage] = useState("");
  const endpoint = `/api/admin/articles/${encodeURIComponent(externalId)}/calendar-actions`;
  const editorHref = `/admin/articles/${encodeURIComponent(externalId)}`;

  async function updateCalendarAction(body: Record<string, unknown>) {
    const response = await fetch(endpoint, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(result.error || "The article could not be updated.");
    }
    return result as {
      facebookPostingEnabled?: boolean;
      facebookPostStatus?: FacebookPostStatus;
    };
  }

  async function publishNow() {
    if (
      !window.confirm(
        facebookEnabled
          ? "Publish this article now and keep Facebook posting approved?"
          : "Publish this article now?",
      )
    ) {
      return;
    }

    setBusyAction("publish");
    setMessage("");
    try {
      const result = await updateCalendarAction({ action: "publishNow" });
      if (result.facebookPostStatus) {
        setCurrentFacebookStatus(result.facebookPostStatus);
      }
      setMessage("Article published.");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "The article could not be published.",
      );
    } finally {
      setBusyAction(null);
    }
  }

  async function toggleFacebook(next: boolean) {
    if (next && !facebookBlurb?.trim()) {
      setMessage(
        "Add a Facebook blurb in the Article Editor before approving Facebook posting.",
      );
      return;
    }

    setBusyAction("facebook");
    setMessage("");
    try {
      const result = await updateCalendarAction({
        action: "setFacebookApproval",
        facebookPostingEnabled: next,
      });
      setFacebookEnabled(result.facebookPostingEnabled === true);
      if (result.facebookPostStatus) {
        setCurrentFacebookStatus(result.facebookPostStatus);
      }
      setMessage(
        next
          ? "Facebook posting approved for this article."
          : "Facebook posting approval removed.",
      );
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Facebook approval could not be updated.",
      );
    } finally {
      setBusyAction(null);
    }
  }

  const facebookLocked = currentFacebookStatus === "POSTED";

  return (
    <div className="w-full space-y-3 md:min-w-80 md:max-w-md">
      <div className="flex flex-wrap items-center gap-2 md:justify-end">
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${statusClass(currentFacebookStatus)}`}
        >
          Facebook: {statusLabel[currentFacebookStatus]}
        </span>
        {currentFacebookStatus === "POSTED" && facebookPostUrl ? (
          <a
            href={facebookPostUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-blue-300 bg-white px-3 py-1 text-xs font-bold text-blue-700 hover:border-blue-500"
          >
            View Facebook post
          </a>
        ) : null}
      </div>

      <label className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm font-semibold text-slate-800">
        <input
          type="checkbox"
          checked={facebookEnabled}
          disabled={facebookLocked || busyAction !== null}
          onChange={(event) => void toggleFacebook(event.target.checked)}
          className="mt-1 h-4 w-4 accent-blue-600"
        />
        <span>Post to Facebook after this article is published</span>
      </label>

      {currentFacebookStatus === "FAILED" && facebookPostError ? (
        <p className="text-sm font-semibold text-red-700">
          Facebook: {facebookPostError}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3 md:justify-end">
        {publicationState !== "Published" ? (
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => void publishNow()}
            className="rounded-lg bg-lime-400 px-4 py-2 text-sm font-black text-slate-950 hover:bg-lime-300 disabled:opacity-60"
          >
            {busyAction === "publish" ? "Publishing..." : "Publish now"}
          </button>
        ) : null}

        <Link
          href={editorHref}
          className="rounded-lg bg-blue-700 px-4 py-2 text-center text-sm font-bold text-white hover:bg-blue-600"
        >
          {publicationState === "Scheduled" ? "Reschedule" : "Schedule"}
        </Link>

        <Link
          href={editorHref}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-center text-sm font-bold text-slate-800 hover:border-lime-500"
        >
          Edit
        </Link>
      </div>

      {message ? (
        <p className="text-sm font-semibold text-slate-700">{message}</p>
      ) : null}
    </div>
  );
}

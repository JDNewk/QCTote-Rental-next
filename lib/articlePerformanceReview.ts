import type {
  SearchEvidenceRow,
  SearchEvidenceSnapshot,
} from "@/lib/searchEvidenceSnapshot";

export const ARTICLE_REVIEW_MONTHS = 6;

export type ReviewState = {
  due: boolean;
  dueAt: string;
  anchorAt: string;
  label: "Review due" | "Review current";
};

export type EvidenceTotals = {
  clicks: number;
  impressions: number;
  ctr: number;
  averagePosition: number | null;
  queryCount: number;
  pageCount: number;
};

export type EvidenceComparison = {
  previous: EvidenceTotals | null;
  current: EvidenceTotals;
  clicksChange: number | null;
  impressionsChange: number | null;
  ctrChange: number | null;
  positionChange: number | null;
  newQueries: string[];
  newPages: string[];
  signal:
    | "baseline-established"
    | "insufficient-evidence"
    | "continue-monitoring"
    | "title-meta-opportunity"
    | "content-refresh-worth-researching"
    | "possible-overlap";
  summary: string;
};

function addMonths(date: Date, months: number) {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

export function articleReviewState(input: {
  publishedAt: Date;
  lastReviewedAt: Date | null;
  now?: Date;
}): ReviewState {
  const now = input.now ?? new Date();
  const anchor = input.lastReviewedAt ?? input.publishedAt;
  const dueAt = addMonths(anchor, ARTICLE_REVIEW_MONTHS);
  const due = dueAt <= now;
  return {
    due,
    dueAt: dueAt.toISOString(),
    anchorAt: anchor.toISOString(),
    label: due ? "Review due" : "Review current",
  };
}

function totals(rows: SearchEvidenceRow[]): EvidenceTotals {
  const clicks = rows.reduce((sum, row) => sum + row.clicks, 0);
  const impressions = rows.reduce((sum, row) => sum + row.impressions, 0);
  const weightedPosition = rows.reduce(
    (sum, row) => sum + row.position * row.impressions,
    0,
  );
  return {
    clicks,
    impressions,
    ctr: impressions > 0 ? clicks / impressions : 0,
    averagePosition: impressions > 0 ? weightedPosition / impressions : null,
    queryCount: new Set(rows.map((row) => row.query).filter(Boolean)).size,
    pageCount: new Set(rows.map((row) => row.page).filter(Boolean)).size,
  };
}

export function compareSearchEvidence(
  previousSnapshot: SearchEvidenceSnapshot | null,
  currentSnapshot: SearchEvidenceSnapshot,
): EvidenceComparison {
  const previous = previousSnapshot ? totals(previousSnapshot.rows) : null;
  const current = totals(currentSnapshot.rows);
  const previousQueries = new Set(
    previousSnapshot?.rows.map((row) => row.query).filter(Boolean) ?? [],
  );
  const previousPages = new Set(
    previousSnapshot?.rows.map((row) => row.page).filter(Boolean) ?? [],
  );
  const newQueries = [
    ...new Set(
      currentSnapshot.rows
        .map((row) => row.query)
        .filter((query) => query && !previousQueries.has(query)),
    ),
  ];
  const newPages = [
    ...new Set(
      currentSnapshot.rows
        .map((row) => row.page)
        .filter((page) => page && !previousPages.has(page)),
    ),
  ];

  let signal: EvidenceComparison["signal"] = "continue-monitoring";
  let summary =
    "Current evidence does not show a clear mechanical reason to change the article.";

  if (!previous) {
    signal =
      current.impressions === 0 ? "insufficient-evidence" : "baseline-established";
    summary =
      current.impressions === 0
        ? "No matching rows were returned. Preserve the snapshot and continue monitoring."
        : "A review baseline was established. Complete the human review before deciding whether changes are needed.";
  } else if (current.impressions === 0) {
    signal = "insufficient-evidence";
    summary =
      "The refreshed snapshot contains no matching rows. This is insufficient evidence for an automatic change.";
  } else if (current.pageCount > 1 && newPages.length > 0) {
    signal = "possible-overlap";
    summary =
      "Multiple pages are appearing in the refreshed query cluster. Review possible overlap or cannibalization.";
  } else if (
    current.impressions > previous.impressions &&
    current.clicks === 0
  ) {
    signal = "title-meta-opportunity";
    summary =
      "Visibility increased without clicks. Review title, meta description, and search-intent alignment.";
  } else if (
    previous.averagePosition !== null &&
    current.averagePosition !== null &&
    current.averagePosition - previous.averagePosition >= 3
  ) {
    signal = "content-refresh-worth-researching";
    summary =
      "Average position declined materially in this snapshot. Research whether a content refresh is warranted.";
  }

  return {
    previous,
    current,
    clicksChange: previous ? current.clicks - previous.clicks : null,
    impressionsChange: previous
      ? current.impressions - previous.impressions
      : null,
    ctrChange: previous ? current.ctr - previous.ctr : null,
    positionChange:
      previous !== null &&
      previous.averagePosition !== null &&
      current.averagePosition !== null
        ? current.averagePosition - previous.averagePosition
        : null,
    newQueries,
    newPages,
    signal,
    summary,
  };
}

import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import {
  validateSearchEvidenceSnapshot,
  type SearchEvidenceSnapshot,
} from "@/lib/searchEvidenceSnapshot";

type SearchEvidenceRow = {
  planSlug: string;
  snapshotJson: Prisma.JsonValue;
  createdAt: Date;
};

type SearchEvidenceSnapshotOnlyRow = {
  snapshotJson: Prisma.JsonValue;
};

export async function getStoredSearchEvidence(
  planSlug: string,
): Promise<SearchEvidenceSnapshot | null> {
  const row = await getPrisma().searchEvidenceSnapshot.findFirst({
    where: { planSlug },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { snapshotJson: true },
  });
  return row ? validateSearchEvidenceSnapshot(row.snapshotJson) : null;
}

export async function getStoredSearchEvidenceHistory(
  planSlug: string,
): Promise<SearchEvidenceSnapshot[]> {
  const rows = (await getPrisma().searchEvidenceSnapshot.findMany({
    where: { planSlug },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: { snapshotJson: true },
  })) as SearchEvidenceSnapshotOnlyRow[];

  return rows.map((row: SearchEvidenceSnapshotOnlyRow) =>
    validateSearchEvidenceSnapshot(row.snapshotJson),
  );
}

export async function listStoredSearchEvidence(): Promise<
  Array<{ planSlug: string; snapshot: SearchEvidenceSnapshot }>
> {
  const rows = (await getPrisma().searchEvidenceSnapshot.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { planSlug: true, snapshotJson: true, createdAt: true },
  })) as SearchEvidenceRow[];

  const latest = new Map<string, SearchEvidenceSnapshot>();
  for (const row of rows) {
    if (!latest.has(row.planSlug)) {
      latest.set(row.planSlug, validateSearchEvidenceSnapshot(row.snapshotJson));
    }
  }
  return [...latest.entries()].map(([planSlug, snapshot]) => ({
    planSlug,
    snapshot,
  }));
}

export async function saveStoredSearchEvidence(
  planSlug: string,
  title: string,
  snapshot: SearchEvidenceSnapshot,
) {
  const value = validateSearchEvidenceSnapshot(
    snapshot,
  ) as unknown as Prisma.InputJsonValue;
  await getPrisma().searchEvidenceSnapshot.create({
    data: { planSlug, title, snapshotJson: value },
  });
  return snapshot;
}

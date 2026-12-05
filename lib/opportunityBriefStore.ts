import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import {
  validateOpportunityBrief,
  type OpportunityBrief,
} from "@/lib/opportunityBriefContract";
import {
  assertExternalResourcesResolved,
  syncProposedExternalResources,
} from "@/lib/externalResourceReviewStore";

export type StoredOpportunityBriefStatus = "LOADED" | "APPROVED";
export type StoredOpportunityBrief = {
  planSlug: string;
  status: StoredOpportunityBriefStatus;
  approvedAt: Date | null;
  brief: OpportunityBrief;
};

type OpportunityBriefRow = {
  planSlug: string;
  status: string;
  approvedAt: Date | null;
  briefJson: Prisma.JsonValue;
};

export async function getStoredOpportunityBrief(
  planSlug: string,
): Promise<Omit<StoredOpportunityBrief, "planSlug"> | null> {
  const record = (await getPrisma().opportunityBrief.findUnique({
    where: { planSlug },
  })) as OpportunityBriefRow | null;
  if (!record) return null;
  return {
    status: record.status as StoredOpportunityBriefStatus,
    approvedAt: record.approvedAt,
    brief: validateOpportunityBrief(record.briefJson, planSlug),
  };
}

export async function listStoredOpportunityBriefs(): Promise<StoredOpportunityBrief[]> {
  const rows = (await getPrisma().opportunityBrief.findMany()) as OpportunityBriefRow[];
  return rows.map((row): StoredOpportunityBrief => ({
    planSlug: row.planSlug,
    status: row.status as StoredOpportunityBriefStatus,
    approvedAt: row.approvedAt,
    brief: validateOpportunityBrief(row.briefJson, row.planSlug),
  }));
}

export async function saveLoadedOpportunityBrief(
  planSlug: string,
  title: string,
  value: unknown,
) {
  const brief = validateOpportunityBrief(value, planSlug);
  const briefJson = brief as unknown as Prisma.InputJsonValue;
  await getPrisma().opportunityBrief.upsert({
    where: { planSlug },
    create: { planSlug, title, briefJson, status: "LOADED" },
    update: { title, briefJson, status: "LOADED", approvedAt: null },
  });
  await syncProposedExternalResources(planSlug, brief.proposedExternalResources);
  return brief;
}

export async function approveStoredOpportunityBrief(planSlug: string) {
  const existing = await getStoredOpportunityBrief(planSlug);
  if (!existing) throw new Error("Load an Opportunity Brief before approving it.");
  await assertExternalResourcesResolved(planSlug, existing.brief);
  await getPrisma().opportunityBrief.update({
    where: { planSlug },
    data: { status: "APPROVED", approvedAt: new Date() },
  });
  return existing.brief;
}

export async function reopenStoredOpportunityBrief(planSlug: string) {
  const existing = await getStoredOpportunityBrief(planSlug);
  if (!existing) throw new Error("No stored Opportunity Brief exists to reopen.");
  if (existing.status !== "APPROVED") {
    throw new Error("Only an approved Opportunity Brief can be reopened.");
  }
  await getPrisma().opportunityBrief.update({
    where: { planSlug },
    data: { status: "LOADED", approvedAt: null },
  });
  return existing.brief;
}

export async function rejectStoredOpportunityBrief(planSlug: string) {
  await getPrisma().opportunityBrief.deleteMany({ where: { planSlug } });
}

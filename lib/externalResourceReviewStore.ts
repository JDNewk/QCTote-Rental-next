import { getPrisma } from "@/lib/prisma";
import type {
  OpportunityBrief,
  OpportunityBriefApprovedExternalResource,
  OpportunityBriefProposedExternalResource,
} from "@/lib/opportunityBriefContract";

export type ExternalSourceReview = {
  id: string;
  organization: string;
  domain: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  decisionNotes: string | null;
};

export type ExternalResourceReview = {
  id: string;
  organization: string;
  domain: string;
  resource: string;
  url: string;
  purpose: string;
  applicabilityCautions: string;
  verifiedDate: string;
  verificationNotes: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  decisionNotes: string | null;
  source: ExternalSourceReview;
};

function organizationKey(organization: string) {
  return organization.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function syncProposedExternalResources(
  planSlug: string,
  resources: OpportunityBriefProposedExternalResource[],
) {
  const prisma = getPrisma();

  for (const resource of resources) {
    const source = await prisma.externalSource.upsert({
      where: {
        organizationKey_domain: {
          organizationKey: organizationKey(resource.organization),
          domain: resource.domain,
        },
      },
      create: {
        organization: resource.organization,
        organizationKey: organizationKey(resource.organization),
        domain: resource.domain,
      },
      update: {
        organization: resource.organization,
      },
    });

    await prisma.externalResourceDecision.upsert({
      where: {
        planSlug_url_purpose: {
          planSlug,
          url: resource.url,
          purpose: resource.purpose,
        },
      },
      create: {
        planSlug,
        sourceId: source.id,
        organization: resource.organization,
        domain: resource.domain,
        resource: resource.resource,
        url: resource.url,
        purpose: resource.purpose,
        applicabilityCautions: resource.applicabilityCautions,
        verifiedDate: resource.verifiedDate,
        verificationNotes: resource.verificationNotes,
      },
      update: {
        sourceId: source.id,
        organization: resource.organization,
        domain: resource.domain,
        resource: resource.resource,
        applicabilityCautions: resource.applicabilityCautions,
        verifiedDate: resource.verifiedDate,
        verificationNotes: resource.verificationNotes,
      },
    });
  }
}

export async function getExternalResourceReview(
  planSlug: string,
  brief: OpportunityBrief,
): Promise<ExternalResourceReview[]> {
  if (!brief.proposedExternalResources.length) return [];

  const rows = await getPrisma().externalResourceDecision.findMany({
    where: { planSlug },
    include: { source: true },
    orderBy: { createdAt: "asc" },
  });

  return brief.proposedExternalResources.map((proposal) => {
    const row = rows.find(
      (candidate: (typeof rows)[number]) => candidate.url === proposal.url && candidate.purpose === proposal.purpose,
    );
    if (!row || !row.source) {
      throw new Error("External-resource review records are missing. Reload the Opportunity Brief to initialize them.");
    }
    return {
      id: row.id,
      organization: row.organization,
      domain: row.domain,
      resource: row.resource,
      url: row.url,
      purpose: row.purpose,
      applicabilityCautions: row.applicabilityCautions,
      verifiedDate: row.verifiedDate,
      verificationNotes: row.verificationNotes,
      status: row.status as ExternalResourceReview["status"],
      decisionNotes: row.decisionNotes,
      source: {
        id: row.source.id,
        organization: row.source.organization,
        domain: row.source.domain,
        status: row.source.status as ExternalSourceReview["status"],
        decisionNotes: row.source.decisionNotes,
      },
    };
  });
}

export async function decideExternalSource(input: {
  sourceId: string;
  decision: "APPROVED" | "REJECTED";
  notes?: string;
}) {
  await getPrisma().externalSource.update({
    where: { id: input.sourceId },
    data: {
      status: input.decision,
      decisionNotes: input.notes?.trim() || null,
      decidedAt: new Date(),
    },
  });
}

export async function decideExternalResource(input: {
  resourceId: string;
  decision: "APPROVED" | "REJECTED";
  notes?: string;
}) {
  await getPrisma().externalResourceDecision.update({
    where: { id: input.resourceId },
    data: {
      status: input.decision,
      decisionNotes: input.notes?.trim() || null,
      decidedAt: new Date(),
    },
  });
}

export async function assertExternalResourcesResolved(planSlug: string, brief: OpportunityBrief) {
  const review = await getExternalResourceReview(planSlug, brief);
  const unresolved = review.filter(
    (item) => item.source.status === "PENDING" || item.status === "PENDING",
  );
  if (unresolved.length) {
    throw new Error(
      `Resolve the source and exact-resource decisions for all proposed external resources before approving this Opportunity Brief. ${unresolved.length} proposal(s) remain unresolved.`,
    );
  }
}

export async function getApprovedExternalResources(
  planSlug: string,
  brief: OpportunityBrief,
): Promise<OpportunityBriefApprovedExternalResource[]> {
  const review = await getExternalResourceReview(planSlug, brief);
  return review
    .filter((item) => item.source.status === "APPROVED" && item.status === "APPROVED")
    .map((item) => ({
      organization: item.organization,
      resource: item.resource,
      url: item.url,
      purpose: item.purpose,
    }));
}

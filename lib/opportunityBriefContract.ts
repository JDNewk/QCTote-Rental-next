export type OpportunityBriefPriority = "High" | "Medium" | "Low";

export const OPPORTUNITY_BRIEF_ACTIONS = [
  "Create new article",
  "Rewrite existing article",
  "Reframe existing article",
  "Recover evidence-backed URL",
  "Consolidate",
  "Defer",
  "Monitor",
  "No article recommended",
] as const;

export type OpportunityBriefRecommendedAction =
  (typeof OPPORTUNITY_BRIEF_ACTIONS)[number];

export type OpportunityBriefProposedExternalResource = {
  organization: string;
  domain: string;
  resource: string;
  url: string;
  purpose: string;
  applicabilityCautions: string;
  verifiedDate: string;
  verificationStatus: "verified";
  verificationNotes: string;
};

export type OpportunityBriefApprovedExternalResource = {
  organization: string;
  resource: string;
  url: string;
  purpose: string;
};

type ExactUrlEvidence = {
  status: "available" | "not-applicable" | "unavailable";
  url: string | null;
  source: string;
  dateRange: string;
  impressions: number | null;
  clicks: number | null;
  averagePosition: number | null;
  notes: string;
};

type SearchConsoleEvidence = {
  status: "available" | "not-available";
  source: string;
  dateRange: string;
  observedQueries: string[];
  relevantPages: string[];
  findings: string[];
};

type GoogleTrendsEvidence = {
  status: "used" | "not-material" | "not-available";
  dateRange: string;
  geography: string;
  terms: string[];
  findings: string[];
};

export type OpportunityBrief = {
  version: 1;
  slug: string;
  researchDate: string;
  recommendedAction: OpportunityBriefRecommendedAction;
  priority: OpportunityBriefPriority;
  primarySearchIntent: string;
  businessRelevance: string;
  exactUrlEvidence: ExactUrlEvidence;
  searchConsoleEvidence: SearchConsoleEvidence;
  googleTrendsEvidence: GoogleTrendsEvidence;
  searchLandscape: string[];
  contentGaps: string[];
  recommendedAngle: string;
  importantSubIntents: string[];
  serviceMismatchCautions: string[];
  internalLinkOpportunities: string[];
  proposedExternalResources: OpportunityBriefProposedExternalResource[];
  measurementPlan: string[];
  generationGuardrails: string[];
};

function obj(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function requiredString(value: unknown, label: string) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${label} is required.`);
  }
  return value.trim();
}

function optionalString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function nullableString(value: unknown) {
  const valueString = optionalString(value);
  return valueString || null;
}

function finiteNumberOrNull(value: unknown, label: string) {
  if (value == null || value === "") return null;
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`${label} must be a number or null.`);
  }
  return value;
}

function toReadableString(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  const record = obj(value);
  if (!record) return null;
  if (typeof record.url === "string" && record.url.trim()) {
    const use = optionalString(record.use);
    return use ? `${record.url.trim()} - ${use}` : record.url.trim();
  }
  const preferred = [
    "observation", "finding", "text", "description", "note", "label",
    "value", "opportunity", "caution",
  ];
  for (const key of preferred) {
    const candidate = record[key];
    if (typeof candidate === "string" && candidate.trim()) return candidate.trim();
  }
  const parts = Object.entries(record)
    .filter(([, item]) => typeof item === "string" && item.trim())
    .map(([key, item]) => `${key}: ${(item as string).trim()}`);
  return parts.length ? parts.join(" | ") : null;
}

function stringList(value: unknown, label: string): string[] {
  if (value == null || value === "") return [];
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed ? [trimmed] : [];
  }
  if (!Array.isArray(value)) throw new Error(`${label} must be an array.`);
  const normalized = value
    .map(toReadableString)
    .filter((item): item is string => Boolean(item));
  if (normalized.length !== value.length) {
    throw new Error(`${label} contains an unsupported item.`);
  }
  return normalized;
}

function pick(record: Record<string, unknown>, ...keys: string[]) {
  for (const key of keys) {
    if (record[key] !== undefined) return record[key];
  }
  return undefined;
}

function normalizePriority(value: unknown): OpportunityBriefPriority {
  const raw = String(value ?? "").trim().toLowerCase();
  if (raw === "high") return "High";
  if (raw === "medium") return "Medium";
  if (raw === "low") return "Low";
  throw new Error("Priority must be High, Medium, or Low.");
}

function normalizeAction(value: unknown): OpportunityBriefRecommendedAction {
  const raw = String(value ?? "").trim();
  const key = raw.toLowerCase().replace(/[_\s]+/g, "-");
  const aliases: Record<string, OpportunityBriefRecommendedAction> = {
    "create-new-article": "Create new article",
    "rewrite-existing-article": "Rewrite existing article",
    "reframe-existing-article": "Reframe existing article",
    "recover-evidence-backed-url": "Recover evidence-backed URL",
    consolidate: "Consolidate",
    defer: "Defer",
    monitor: "Monitor",
    "no-article-recommended": "No article recommended",
  };
  const action = aliases[key];
  if (!action) throw new Error("Recommended action is not supported.");
  return action;
}

function normalizeLandscape(record: Record<string, unknown>): string[] {
  const canonical = pick(record, "searchLandscape", "search_landscape");
  if (canonical !== undefined && canonical !== null) {
    return stringList(canonical, "Search landscape");
  }
  const current = obj(pick(record, "currentSearchLandscape", "current_search_landscape"));
  if (current) {
    const observations = stringList(
      pick(current, "observations", "findings") ?? [],
      "Search landscape observations",
    );
    const reviewDate = optionalString(pick(current, "reviewDate", "review_date"));
    const interpretation = optionalString(current.interpretation);
    const result = reviewDate
      ? [`Search landscape reviewed ${reviewDate}.`, ...observations]
      : observations;
    if (interpretation) result.push(interpretation);
    return result;
  }
  throw new Error("Search landscape must be an array.");
}

function parseVerifiedResource(value: unknown, index: number) {
  const resource = obj(value);
  if (!resource) throw new Error(`External resource ${index + 1} is invalid.`);
  const label = `External resource ${index + 1}`;
  const url = requiredString(resource.url, `${label} URL`);
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`${label} URL must be a valid absolute URL.`);
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error(`${label} URL must use http or https.`);
  }
  const verificationStatus = optionalString(
    pick(resource, "verificationStatus", "verification_status"),
  ).toLowerCase();
  if (verificationStatus !== "verified") {
    throw new Error(`${label} must confirm the exact URL with verificationStatus "verified".`);
  }
  const suppliedDomain = optionalString(resource.domain).toLowerCase();
  const domain = parsed.hostname.toLowerCase().replace(/^www\./, "");
  if (suppliedDomain && suppliedDomain.replace(/^www\./, "") !== domain) {
    throw new Error(`${label} domain must match the exact URL hostname.`);
  }
  return {
    organization: requiredString(resource.organization, `${label} organization`),
    domain,
    resource: requiredString(resource.resource, `${label} resource`),
    url,
    purpose: requiredString(resource.purpose, `${label} purpose`),
    applicabilityCautions: requiredString(
      pick(resource, "applicabilityCautions", "applicability_cautions"),
      `${label} applicability cautions`,
    ),
    verifiedDate: requiredString(
      pick(resource, "verifiedDate", "verified_date"),
      `${label} verified date`,
    ),
    verificationStatus: "verified" as const,
    verificationNotes: requiredString(
      pick(resource, "verificationNotes", "verification_notes"),
      `${label} verification notes`,
    ),
  };
}

export function validateOpportunityBrief(
  value: unknown,
  expectedSlug?: string,
): OpportunityBrief {
  const record = obj(value);
  if (!record) throw new Error("The selected file is not a valid Opportunity Brief.");
  if (Number(record.version) !== 1) {
    throw new Error("Opportunity Brief version must be exactly 1.");
  }
  const slug = requiredString(record.slug, "Slug");
  if (expectedSlug && slug !== expectedSlug) {
    throw new Error(`Opportunity Brief slug must match "${expectedSlug}".`);
  }

  const legacyEvidence = obj(pick(record, "searchEvidence", "search_evidence"));
  const exactRaw = obj(pick(record, "exactUrlEvidence", "exact_url_evidence"));
  const exactStatusRaw = optionalString(exactRaw?.status).toLowerCase();
  const exactStatus: ExactUrlEvidence["status"] = [
    "available", "not-applicable", "unavailable",
  ].includes(exactStatusRaw)
    ? (exactStatusRaw as ExactUrlEvidence["status"])
    : legacyEvidence?.existingUrl ? "available" : "not-applicable";
  const exactUrlEvidence: ExactUrlEvidence = {
    status: exactStatus,
    url: nullableString(pick(exactRaw ?? {}, "url") ?? legacyEvidence?.existingUrl),
    source: optionalString(pick(exactRaw ?? {}, "source") ?? legacyEvidence?.source),
    dateRange: optionalString(
      pick(exactRaw ?? {}, "dateRange", "date_range") ?? legacyEvidence?.dateRange,
    ),
    impressions: finiteNumberOrNull(
      pick(exactRaw ?? {}, "impressions") ?? legacyEvidence?.impressions,
      "Impressions",
    ),
    clicks: finiteNumberOrNull(
      pick(exactRaw ?? {}, "clicks") ?? legacyEvidence?.clicks,
      "Clicks",
    ),
    averagePosition: finiteNumberOrNull(
      pick(exactRaw ?? {}, "averagePosition", "average_position") ??
        legacyEvidence?.averagePosition,
      "Average position",
    ),
    notes: optionalString(pick(exactRaw ?? {}, "notes")) ||
      (exactStatus === "not-applicable"
        ? "No exact URL exists for this planned opportunity."
        : ""),
  };

  const searchRaw = obj(pick(
    record,
    "searchConsoleEvidence", "search_console_evidence",
    "searchConsoleTopicEvidence", "search_console_topic_evidence",
  ));
  const searchStatusValue = optionalString(searchRaw?.status).toLowerCase();
  const searchStatus: SearchConsoleEvidence["status"] = [
    "available", "used", "measured", "observed-zero-rows", "observed_zero_rows",
  ].includes(searchStatusValue) ? "available" : "not-available";
  const topicPhrases = stringList(
    pick(searchRaw ?? {}, "topicPhrases", "topic_phrases") ?? [],
    "Search Console topic phrases",
  );
  const returnedRows = pick(searchRaw ?? {}, "returnedQueryPageRows", "returned_query_page_rows");
  const returnedRowCount = Array.isArray(returnedRows) ? returnedRows.length : null;
  const searchFindings = stringList(
    pick(searchRaw ?? {}, "findings", "observations", "notes") ?? [],
    "Search Console findings",
  );
  const augmentedSearchFindings = [...searchFindings];
  if (topicPhrases.length) {
    augmentedSearchFindings.unshift(`Tested topic phrases: ${topicPhrases.join(", ")}.`);
  }
  if (returnedRowCount !== null) {
    augmentedSearchFindings.unshift(`Returned query/page rows: ${returnedRowCount}.`);
  }
  const searchLimitation = optionalString(searchRaw?.limitations);
  if (searchLimitation) augmentedSearchFindings.push(searchLimitation);
  const searchConsoleEvidence: SearchConsoleEvidence = {
    status: searchStatus,
    source: optionalString(searchRaw?.source) ||
      (optionalString(searchRaw?.property)
        ? `Google Search Console ${optionalString(searchRaw?.property)}`
        : ""),
    dateRange: optionalString(pick(searchRaw ?? {}, "dateRange", "date_range")),
    observedQueries: stringList(
      pick(searchRaw ?? {}, "observedQueries", "observed_queries", "queries") ?? [],
      "Observed queries",
    ),
    relevantPages: stringList(
      pick(searchRaw ?? {}, "relevantPages", "relevant_pages", "pages") ?? [],
      "Relevant pages",
    ),
    findings: augmentedSearchFindings,
  };

  const trendsRaw = obj(pick(record, "googleTrendsEvidence", "google_trends_evidence"));
  const trendsStatusRaw = optionalString(trendsRaw?.status).toLowerCase();
  const trendsStatus: GoogleTrendsEvidence["status"] = trendsStatusRaw === "used"
    ? "used"
    : ["not-material", "not_used", "not-used", "not material"].includes(trendsStatusRaw)
      ? "not-material"
      : "not-available";
  const googleTrendsEvidence: GoogleTrendsEvidence = {
    status: trendsStatus,
    dateRange: optionalString(pick(trendsRaw ?? {}, "dateRange", "date_range")),
    geography: optionalString(trendsRaw?.geography),
    terms: stringList(trendsRaw?.terms ?? [], "Google Trends terms"),
    findings: stringList(
      pick(trendsRaw ?? {}, "findings", "observations", "notes") ?? [],
      "Google Trends findings",
    ),
  };

  const proposedValue = pick(
    record,
    "proposedExternalResources", "proposed_external_resources",
  );
  const legacyApprovedValue = pick(
    record,
    "approvedExternalResources", "approved_external_resources",
  );
  const resourcesValue = proposedValue ?? legacyApprovedValue ?? [];
  if (!Array.isArray(resourcesValue)) {
    throw new Error("Proposed external resources must be an array.");
  }
  if (legacyApprovedValue !== undefined && proposedValue === undefined && resourcesValue.length) {
    throw new Error(
      "This brief uses the retired approvedExternalResources format. Regenerate or revise it with proposedExternalResources so every exact URL includes verification details and can receive human review.",
    );
  }
  const proposedExternalResources = resourcesValue.map(parseVerifiedResource);

  return {
    version: 1,
    slug,
    researchDate: requiredString(pick(record, "researchDate", "research_date"), "Research date"),
    recommendedAction: normalizeAction(pick(record, "recommendedAction", "recommended_action")),
    priority: normalizePriority(record.priority),
    primarySearchIntent: requiredString(
      pick(record, "primarySearchIntent", "primary_search_intent"),
      "Primary search intent",
    ),
    businessRelevance: requiredString(
      pick(record, "businessRelevance", "business_relevance"),
      "Business relevance",
    ),
    exactUrlEvidence,
    searchConsoleEvidence,
    googleTrendsEvidence,
    searchLandscape: normalizeLandscape(record),
    contentGaps: stringList(pick(record, "contentGaps", "content_gaps") ?? [], "Content gaps"),
    recommendedAngle: requiredString(
      pick(record, "recommendedAngle", "recommended_angle"),
      "Recommended angle",
    ),
    importantSubIntents: stringList(
      pick(record, "importantSubIntents", "important_sub_intents") ?? [],
      "Important sub-intents",
    ),
    serviceMismatchCautions: stringList(
      pick(record, "serviceMismatchCautions", "service_mismatch_cautions") ?? [],
      "Service-mismatch cautions",
    ),
    internalLinkOpportunities: stringList(
      pick(record, "internalLinkOpportunities", "internal_link_opportunities") ?? [],
      "Internal-link opportunities",
    ),
    proposedExternalResources,
    measurementPlan: stringList(
      pick(record, "measurementPlan", "measurement_plan") ?? [],
      "Measurement plan",
    ),
    generationGuardrails: stringList(
      pick(record, "generationGuardrails", "generation_guardrails") ?? [],
      "Generation guardrails",
    ),
  };
}

export function actionAllowsPackage(action: OpportunityBriefRecommendedAction) {
  return [
    "Create new article",
    "Rewrite existing article",
    "Reframe existing article",
    "Recover evidence-backed URL",
  ].includes(action);
}

export function formatOpportunityBrief(
  brief: OpportunityBrief,
  approvedExternalResources: OpportunityBriefApprovedExternalResource[] = [],
) {
  const NL = String.fromCharCode(10);
  return [
    "APPROVED SEARCH AND CONTENT OPPORTUNITY BRIEF",
    `Research date: ${brief.researchDate}`,
    `Recommended action: ${brief.recommendedAction}`,
    `Priority: ${brief.priority}`,
    "",
    "PRIMARY SEARCH INTENT",
    brief.primarySearchIntent,
    "",
    "BUSINESS RELEVANCE",
    brief.businessRelevance,
    "",
    "EXACT-URL EVIDENCE",
    `Status: ${brief.exactUrlEvidence.status}`,
    `URL: ${brief.exactUrlEvidence.url ?? "None"}`,
    `Source: ${brief.exactUrlEvidence.source || "Not available"}`,
    `Date range: ${brief.exactUrlEvidence.dateRange || "Not available"}`,
    `Impressions: ${brief.exactUrlEvidence.impressions ?? "Not available"}`,
    `Clicks: ${brief.exactUrlEvidence.clicks ?? "Not available"}`,
    `Average position: ${brief.exactUrlEvidence.averagePosition ?? "Not available"}`,
    `Notes: ${brief.exactUrlEvidence.notes}`,
    "",
    "SEARCH CONSOLE TOPIC EVIDENCE",
    `Status: ${brief.searchConsoleEvidence.status}`,
    `Source: ${brief.searchConsoleEvidence.source || "Not available"}`,
    `Date range: ${brief.searchConsoleEvidence.dateRange || "Not available"}`,
    "Observed queries:",
    ...(brief.searchConsoleEvidence.observedQueries.length
      ? brief.searchConsoleEvidence.observedQueries.map((item) => `- ${item}`)
      : ["- None preserved"]),
    "Relevant pages:",
    ...(brief.searchConsoleEvidence.relevantPages.length
      ? brief.searchConsoleEvidence.relevantPages.map((item) => `- ${item}`)
      : ["- None preserved"]),
    "Findings:",
    ...(brief.searchConsoleEvidence.findings.length
      ? brief.searchConsoleEvidence.findings.map((item) => `- ${item}`)
      : ["- None preserved"]),
    "",
    "GOOGLE TRENDS EVIDENCE",
    `Status: ${brief.googleTrendsEvidence.status}`,
    `Date range: ${brief.googleTrendsEvidence.dateRange || "Not available"}`,
    `Geography: ${brief.googleTrendsEvidence.geography || "Not available"}`,
    "Terms:",
    ...(brief.googleTrendsEvidence.terms.length
      ? brief.googleTrendsEvidence.terms.map((item) => `- ${item}`)
      : ["- None preserved"]),
    "Findings:",
    ...(brief.googleTrendsEvidence.findings.length
      ? brief.googleTrendsEvidence.findings.map((item) => `- ${item}`)
      : ["- None preserved"]),
    "",
    "CURRENT SEARCH LANDSCAPE",
    ...brief.searchLandscape.map((item) => `- ${item}`),
    "",
    "RECOMMENDED ANGLE",
    brief.recommendedAngle,
    "",
    "CONTENT GAPS",
    ...brief.contentGaps.map((item) => `- ${item}`),
    "",
    "IMPORTANT SUB-INTENTS",
    ...brief.importantSubIntents.map((item) => `- ${item}`),
    "",
    "SERVICE-MISMATCH CAUTIONS",
    ...brief.serviceMismatchCautions.map((item) => `- ${item}`),
    "",
    "INTERNAL-LINK OPPORTUNITIES",
    ...brief.internalLinkOpportunities.map((item) => `- ${item}`),
    "",
    "PROPOSED EXTERNAL RESOURCES (RESEARCH RECORD ONLY; NOT AN ALLOWLIST)",
    ...(brief.proposedExternalResources.length
      ? brief.proposedExternalResources.map(
          (item) => `- ${item.organization}: ${item.resource} | ${item.url} | Purpose: ${item.purpose} | Cautions: ${item.applicabilityCautions} | Verified ${item.verifiedDate}: ${item.verificationNotes}`,
        )
      : ["- None proposed."]),
    "",
    "APPROVED EXTERNAL RESOURCES",
    ...(approvedExternalResources.length
      ? approvedExternalResources.map(
          (item) => `- ${item.organization}: ${item.resource} | ${item.url} | ${item.purpose}`,
        )
      : ["- None. No external URLs are approved for this article."]),
    "",
    "MEASUREMENT PLAN",
    ...brief.measurementPlan.map((item) => `- ${item}`),
    "",
    "GENERATION GUARDRAILS",
    ...brief.generationGuardrails.map((item) => `- ${item}`),
  ].join(NL);
}

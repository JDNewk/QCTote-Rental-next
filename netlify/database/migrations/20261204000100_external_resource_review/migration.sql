CREATE TYPE "ExternalSourceStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

CREATE TYPE "ExternalResourceDecisionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

CREATE TABLE "external_sources" (
    "id" TEXT NOT NULL,
    "organization" TEXT NOT NULL,
    "organization_key" TEXT NOT NULL,
    "domain" TEXT NOT NULL,
    "status" "ExternalSourceStatus" NOT NULL DEFAULT 'PENDING',
    "decision_notes" TEXT,
    "decided_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "external_sources_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "external_resource_decisions" (
    "id" TEXT NOT NULL,
    "plan_slug" TEXT NOT NULL,
    "source_id" TEXT,
    "organization" TEXT NOT NULL,
    "domain" TEXT NOT NULL,
    "resource" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "applicability_cautions" TEXT NOT NULL,
    "verified_date" TEXT NOT NULL,
    "verification_notes" TEXT NOT NULL,
    "status" "ExternalResourceDecisionStatus" NOT NULL DEFAULT 'PENDING',
    "decision_notes" TEXT,
    "decided_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "external_resource_decisions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "external_sources_organization_key_domain_key"
ON "external_sources"("organization_key", "domain");

CREATE INDEX "external_sources_domain_status_idx"
ON "external_sources"("domain", "status");

CREATE UNIQUE INDEX "external_resource_decisions_plan_slug_url_purpose_key"
ON "external_resource_decisions"("plan_slug", "url", "purpose");

CREATE INDEX "external_resource_decisions_plan_slug_status_idx"
ON "external_resource_decisions"("plan_slug", "status");

CREATE INDEX "external_resource_decisions_domain_status_idx"
ON "external_resource_decisions"("domain", "status");

ALTER TABLE "external_resource_decisions"
ADD CONSTRAINT "external_resource_decisions_source_id_fkey"
FOREIGN KEY ("source_id") REFERENCES "external_sources"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

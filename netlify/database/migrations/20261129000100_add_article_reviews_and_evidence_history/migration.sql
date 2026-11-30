ALTER TABLE "articles"
ADD COLUMN "last_reviewed_at" TIMESTAMP(3);

CREATE INDEX "articles_last_reviewed_at_idx"
ON "articles"("last_reviewed_at");

DROP INDEX IF EXISTS "search_evidence_snapshots_plan_slug_key";

CREATE INDEX "search_evidence_snapshots_plan_slug_created_at_idx"
ON "search_evidence_snapshots"("plan_slug", "created_at");

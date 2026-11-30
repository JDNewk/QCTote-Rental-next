CREATE TABLE "search_evidence_snapshots" (
  "id" TEXT NOT NULL,
  "plan_slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "snapshot_json" JSONB NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "search_evidence_snapshots_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "search_evidence_snapshots_plan_slug_key"
ON "search_evidence_snapshots"("plan_slug");

CREATE TABLE "opportunity_briefs" (
  "id" TEXT NOT NULL,
  "plan_slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "brief_json" JSONB NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'LOADED',
  "approved_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "opportunity_briefs_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "opportunity_briefs_plan_slug_key"
ON "opportunity_briefs"("plan_slug");

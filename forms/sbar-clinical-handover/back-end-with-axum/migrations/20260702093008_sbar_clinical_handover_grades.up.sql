CREATE TABLE IF NOT EXISTS "sbar_clinical_handover_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "sbar_clinical_handover_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_sbar_clinical_handover_grades_parent" FOREIGN KEY ("sbar_clinical_handover_id") REFERENCES "sbar_clinical_handovers" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE sbar_clinical_handover_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

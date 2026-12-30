CREATE TABLE IF NOT EXISTS "flacc_pain_scale_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "flacc_pain_scale_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_flacc_pain_scale_grades_parent" FOREIGN KEY ("flacc_pain_scale_id") REFERENCES "flacc_pain_scales" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE flacc_pain_scale_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

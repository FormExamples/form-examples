CREATE TABLE IF NOT EXISTS "preterm_corr_age_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" double precision NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "preterm_corr_age_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_preterm_corr_age_grades_parent" FOREIGN KEY ("preterm_corr_age_id") REFERENCES "preterm_corr_ages" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE preterm_corr_age_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

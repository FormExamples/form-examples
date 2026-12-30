CREATE TABLE IF NOT EXISTS "kidney_failure_risk_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" double precision NULL,
    "two_year_risk_pct" double precision NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "kidney_failure_risk_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_kidney_failure_risk_grades_parent" FOREIGN KEY ("kidney_failure_risk_id") REFERENCES "kidney_failure_risks" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE kidney_failure_risk_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

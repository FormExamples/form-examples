CREATE TABLE IF NOT EXISTS "uk_noids_report_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "uk_noids_report_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_uk_noids_report_grades_parent" FOREIGN KEY ("uk_noids_report_id") REFERENCES "uk_noids_reports" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE uk_noids_report_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

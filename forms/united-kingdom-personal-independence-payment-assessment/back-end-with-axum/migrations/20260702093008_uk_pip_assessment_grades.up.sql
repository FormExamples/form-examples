CREATE TABLE IF NOT EXISTS "uk_pip_assessment_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "daily_living_points" integer NOT NULL DEFAULT 0,
    "mobility_points" integer NOT NULL DEFAULT 0,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "uk_pip_assessment_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_uk_pip_assessment_grades_parent" FOREIGN KEY ("uk_pip_assessment_id") REFERENCES "uk_pip_assessments" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE uk_pip_assessment_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

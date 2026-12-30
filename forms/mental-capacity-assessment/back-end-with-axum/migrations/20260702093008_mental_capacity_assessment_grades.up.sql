CREATE TABLE IF NOT EXISTS "mental_capacity_assessment_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "mental_capacity_assessment_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_mental_capacity_assessment_grades_parent" FOREIGN KEY ("mental_capacity_assessment_id") REFERENCES "mental_capacity_assessments" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE mental_capacity_assessment_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

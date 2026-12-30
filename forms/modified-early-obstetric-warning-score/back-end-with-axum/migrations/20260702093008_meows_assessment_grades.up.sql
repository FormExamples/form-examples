CREATE TABLE IF NOT EXISTS "meows_assessment_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "red_triggers" integer NOT NULL DEFAULT 0,
    "yellow_triggers" integer NOT NULL DEFAULT 0,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "meows_assessment_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_meows_assessment_grades_parent" FOREIGN KEY ("meows_assessment_id") REFERENCES "meows_assessments" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE meows_assessment_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

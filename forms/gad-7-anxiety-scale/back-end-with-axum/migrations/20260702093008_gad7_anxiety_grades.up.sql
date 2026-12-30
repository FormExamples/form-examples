CREATE TABLE IF NOT EXISTS "gad7_anxiety_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "gad7_anxiety_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_gad7_anxiety_grades_parent" FOREIGN KEY ("gad7_anxiety_id") REFERENCES "gad7_anxieties" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE gad7_anxiety_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

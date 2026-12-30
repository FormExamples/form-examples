CREATE TABLE IF NOT EXISTS "phq9_depression_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "phq9_depression_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_phq9_depression_grades_parent" FOREIGN KEY ("phq9_depression_id") REFERENCES "phq9_depressions" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE phq9_depression_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

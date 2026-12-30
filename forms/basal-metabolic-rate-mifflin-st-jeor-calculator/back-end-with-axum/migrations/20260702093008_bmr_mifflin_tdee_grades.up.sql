CREATE TABLE IF NOT EXISTS "bmr_mifflin_tdee_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "bmr_mifflin_tdee_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_bmr_mifflin_tdee_grades_parent" FOREIGN KEY ("bmr_mifflin_tdee_id") REFERENCES "bmr_mifflin_tdees" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE bmr_mifflin_tdee_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

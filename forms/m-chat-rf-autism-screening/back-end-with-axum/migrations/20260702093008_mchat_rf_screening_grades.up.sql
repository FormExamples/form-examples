CREATE TABLE IF NOT EXISTS "mchat_rf_screening_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "mchat_rf_screening_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_mchat_rf_screening_grades_parent" FOREIGN KEY ("mchat_rf_screening_id") REFERENCES "mchat_rf_screenings" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE mchat_rf_screening_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

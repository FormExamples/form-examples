CREATE TABLE IF NOT EXISTS "uk_dvla_diab1_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "uk_dvla_diab1_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_uk_dvla_diab1_grades_parent" FOREIGN KEY ("uk_dvla_diab1_id") REFERENCES "uk_dvla_diab1s" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE uk_dvla_diab1_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

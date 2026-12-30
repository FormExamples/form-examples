CREATE TABLE IF NOT EXISTS "mar_safety_record_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "mar_safety_record_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_mar_safety_record_grades_parent" FOREIGN KEY ("mar_safety_record_id") REFERENCES "mar_safety_records" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE mar_safety_record_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

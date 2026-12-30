CREATE TABLE IF NOT EXISTS "blood_transfusion_record_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "blood_transfusion_record_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_blood_transfusion_record_grades_parent" FOREIGN KEY ("blood_transfusion_record_id") REFERENCES "blood_transfusion_records" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE blood_transfusion_record_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

CREATE TABLE IF NOT EXISTS "lawton_iadl_scale_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "lawton_iadl_scale_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_lawton_iadl_scale_grades_parent" FOREIGN KEY ("lawton_iadl_scale_id") REFERENCES "lawton_iadl_scales" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE lawton_iadl_scale_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

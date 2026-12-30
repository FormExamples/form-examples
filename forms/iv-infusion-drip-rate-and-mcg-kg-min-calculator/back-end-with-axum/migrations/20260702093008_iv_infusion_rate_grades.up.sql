CREATE TABLE IF NOT EXISTS "iv_infusion_rate_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" double precision NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "iv_infusion_rate_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_iv_infusion_rate_grades_parent" FOREIGN KEY ("iv_infusion_rate_id") REFERENCES "iv_infusion_rates" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE iv_infusion_rate_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

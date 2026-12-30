CREATE TABLE IF NOT EXISTS "holliday_segar_iv_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" double precision NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "holliday_segar_iv_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_holliday_segar_iv_grades_parent" FOREIGN KEY ("holliday_segar_iv_id") REFERENCES "holliday_segar_ivs" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE holliday_segar_iv_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

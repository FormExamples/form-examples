CREATE TABLE IF NOT EXISTS "pack_years_lung_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" double precision NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "pack_years_lung_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_pack_years_lung_grades_parent" FOREIGN KEY ("pack_years_lung_id") REFERENCES "pack_years_lungs" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE pack_years_lung_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

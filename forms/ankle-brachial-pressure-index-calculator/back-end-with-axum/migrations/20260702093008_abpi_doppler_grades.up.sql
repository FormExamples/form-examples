CREATE TABLE IF NOT EXISTS "abpi_doppler_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" double precision NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "abpi_doppler_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_abpi_doppler_grades_parent" FOREIGN KEY ("abpi_doppler_id") REFERENCES "abpi_dopplers" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE abpi_doppler_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

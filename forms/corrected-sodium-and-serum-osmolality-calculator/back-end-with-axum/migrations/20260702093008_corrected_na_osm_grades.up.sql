CREATE TABLE IF NOT EXISTS "corrected_na_osm_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" double precision NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "corrected_na_osm_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_corrected_na_osm_grades_parent" FOREIGN KEY ("corrected_na_osm_id") REFERENCES "corrected_na_osms" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE corrected_na_osm_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

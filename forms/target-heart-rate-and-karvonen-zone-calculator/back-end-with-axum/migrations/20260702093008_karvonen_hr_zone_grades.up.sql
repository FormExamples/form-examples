CREATE TABLE IF NOT EXISTS "karvonen_hr_zone_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "karvonen_hr_zone_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_karvonen_hr_zone_grades_parent" FOREIGN KEY ("karvonen_hr_zone_id") REFERENCES "karvonen_hr_zones" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE karvonen_hr_zone_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

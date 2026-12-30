CREATE TABLE IF NOT EXISTS "free_water_deficit_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" double precision NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "free_water_deficit_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_free_water_deficit_grades_parent" FOREIGN KEY ("free_water_deficit_id") REFERENCES "free_water_deficits" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE free_water_deficit_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

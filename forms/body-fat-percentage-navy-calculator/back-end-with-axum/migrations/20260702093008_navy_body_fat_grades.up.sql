CREATE TABLE IF NOT EXISTS "navy_body_fat_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" double precision NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "navy_body_fat_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_navy_body_fat_grades_parent" FOREIGN KEY ("navy_body_fat_id") REFERENCES "navy_body_fats" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE navy_body_fat_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

CREATE TABLE IF NOT EXISTS "cockcroft_gault_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" double precision NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "cockcroft_gault_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_cockcroft_gault_grades_parent" FOREIGN KEY ("cockcroft_gault_id") REFERENCES "cockcroft_gaults" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE cockcroft_gault_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

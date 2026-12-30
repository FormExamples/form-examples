CREATE TABLE IF NOT EXISTS "ldl_cholesterol_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" double precision NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "ldl_cholesterol_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_ldl_cholesterol_grades_parent" FOREIGN KEY ("ldl_cholesterol_id") REFERENCES "ldl_cholesterols" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE ldl_cholesterol_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

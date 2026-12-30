CREATE TABLE IF NOT EXISTS "pressure_ulcer_push_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "pressure_ulcer_push_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_pressure_ulcer_push_grades_parent" FOREIGN KEY ("pressure_ulcer_push_id") REFERENCES "pressure_ulcer_pushes" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE pressure_ulcer_push_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

CREATE TABLE IF NOT EXISTS "schwartz_paed_egfr_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" double precision NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "schwartz_paed_egfr_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_schwartz_paed_egfr_grades_parent" FOREIGN KEY ("schwartz_paed_egfr_id") REFERENCES "schwartz_paed_egfrs" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE schwartz_paed_egfr_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

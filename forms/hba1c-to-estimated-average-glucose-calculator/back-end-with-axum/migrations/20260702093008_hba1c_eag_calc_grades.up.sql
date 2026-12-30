CREATE TABLE IF NOT EXISTS "hba1c_eag_calc_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" double precision NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "hba1c_eag_calc_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_hba1c_eag_calc_grades_parent" FOREIGN KEY ("hba1c_eag_calc_id") REFERENCES "hba1c_eag_calcs" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE hba1c_eag_calc_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

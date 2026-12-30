CREATE TABLE IF NOT EXISTS "charlson_cci_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "charlson_cci_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_charlson_cci_grades_parent" FOREIGN KEY ("charlson_cci_id") REFERENCES "charlson_ccis" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE charlson_cci_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

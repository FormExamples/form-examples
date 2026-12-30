CREATE TABLE IF NOT EXISTS "ssi_surveillance_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "ssi_surveillance_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_ssi_surveillance_grades_parent" FOREIGN KEY ("ssi_surveillance_id") REFERENCES "ssi_surveillances" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE ssi_surveillance_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

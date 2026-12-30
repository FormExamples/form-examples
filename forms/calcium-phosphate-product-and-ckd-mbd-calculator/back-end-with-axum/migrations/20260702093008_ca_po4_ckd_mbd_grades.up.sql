CREATE TABLE IF NOT EXISTS "ca_po4_ckd_mbd_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" double precision NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "ca_po4_ckd_mbd_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_ca_po4_ckd_mbd_grades_parent" FOREIGN KEY ("ca_po4_ckd_mbd_id") REFERENCES "ca_po4_ckd_mbds" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE ca_po4_ckd_mbd_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

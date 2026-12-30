CREATE TABLE IF NOT EXISTS "fib4_liver_fibrosis_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" double precision NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "fib4_liver_fibrosis_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_fib4_liver_fibrosis_grades_parent" FOREIGN KEY ("fib4_liver_fibrosis_id") REFERENCES "fib4_liver_fibroses" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE fib4_liver_fibrosis_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

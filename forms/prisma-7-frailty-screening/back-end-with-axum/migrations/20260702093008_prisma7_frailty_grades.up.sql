CREATE TABLE IF NOT EXISTS "prisma7_frailty_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "prisma7_frailty_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_prisma7_frailty_grades_parent" FOREIGN KEY ("prisma7_frailty_id") REFERENCES "prisma7_frailties" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE prisma7_frailty_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

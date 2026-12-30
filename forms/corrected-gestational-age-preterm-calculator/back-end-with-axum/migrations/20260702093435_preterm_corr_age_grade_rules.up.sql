CREATE TABLE IF NOT EXISTS "preterm_corr_age_grade_rules" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "rule_id" varchar NOT NULL DEFAULT '',
    "instrument" varchar NOT NULL DEFAULT '',
    "points" integer NOT NULL DEFAULT 0,
    "band" varchar NOT NULL DEFAULT '',
    "category" varchar NOT NULL DEFAULT '',
    "description" varchar NOT NULL DEFAULT '',
    "preterm_corr_age_grade_id" uuid NOT NULL,
    CONSTRAINT "fk_preterm_corr_age_grade_rules_grade" FOREIGN KEY ("preterm_corr_age_grade_id") REFERENCES "preterm_corr_age_grades" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE preterm_corr_age_grade_rules ALTER COLUMN id SET DEFAULT gen_random_uuid();

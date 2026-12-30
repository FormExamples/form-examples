CREATE TABLE IF NOT EXISTS "who5_wellbeing_index_grade_rules" (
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
    "who5_wellbeing_index_grade_id" uuid NOT NULL,
    CONSTRAINT "fk_who5_wellbeing_index_grade_rules_grade" FOREIGN KEY ("who5_wellbeing_index_grade_id") REFERENCES "who5_wellbeing_index_grades" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE who5_wellbeing_index_grade_rules ALTER COLUMN id SET DEFAULT gen_random_uuid();

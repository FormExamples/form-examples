CREATE TABLE IF NOT EXISTS "canadian_ct_head_rule_grade_rules" (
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
    "canadian_ct_head_rule_grade_id" uuid NOT NULL,
    CONSTRAINT "fk_canadian_ct_head_rule_grade_rules_grade" FOREIGN KEY ("canadian_ct_head_rule_grade_id") REFERENCES "canadian_ct_head_rule_grades" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE canadian_ct_head_rule_grade_rules ALTER COLUMN id SET DEFAULT gen_random_uuid();

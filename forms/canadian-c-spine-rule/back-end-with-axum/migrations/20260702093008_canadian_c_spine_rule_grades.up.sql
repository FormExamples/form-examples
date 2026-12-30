CREATE TABLE IF NOT EXISTS "canadian_c_spine_rule_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "canadian_c_spine_rule_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_canadian_c_spine_rule_grades_parent" FOREIGN KEY ("canadian_c_spine_rule_id") REFERENCES "canadian_c_spine_rules" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE canadian_c_spine_rule_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

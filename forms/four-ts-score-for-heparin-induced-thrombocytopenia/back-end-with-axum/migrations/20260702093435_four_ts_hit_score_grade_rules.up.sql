CREATE TABLE IF NOT EXISTS "four_ts_hit_score_grade_rules" (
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
    "four_ts_hit_score_grade_id" uuid NOT NULL,
    CONSTRAINT "fk_four_ts_hit_score_grade_rules_grade" FOREIGN KEY ("four_ts_hit_score_grade_id") REFERENCES "four_ts_hit_score_grades" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE four_ts_hit_score_grade_rules ALTER COLUMN id SET DEFAULT gen_random_uuid();

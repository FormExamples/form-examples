CREATE TABLE IF NOT EXISTS "four_ts_hit_score_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "four_ts_hit_score_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_four_ts_hit_score_grades_parent" FOREIGN KEY ("four_ts_hit_score_id") REFERENCES "four_ts_hit_scores" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE four_ts_hit_score_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

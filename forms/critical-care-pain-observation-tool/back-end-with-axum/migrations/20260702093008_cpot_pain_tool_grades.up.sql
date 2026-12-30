CREATE TABLE IF NOT EXISTS "cpot_pain_tool_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "cpot_pain_tool_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_cpot_pain_tool_grades_parent" FOREIGN KEY ("cpot_pain_tool_id") REFERENCES "cpot_pain_tools" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE cpot_pain_tool_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

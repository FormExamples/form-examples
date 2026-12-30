CREATE TABLE IF NOT EXISTS "sepsis_six_bundle_grade_flags" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "flag_id" varchar NOT NULL DEFAULT '',
    "category" varchar NOT NULL DEFAULT '',
    "priority" varchar NOT NULL DEFAULT '',
    "description" varchar NOT NULL DEFAULT '',
    "suggested_action" varchar NOT NULL DEFAULT '',
    "sepsis_six_bundle_grade_id" uuid NOT NULL,
    CONSTRAINT "fk_sepsis_six_bundle_grade_flags_grade" FOREIGN KEY ("sepsis_six_bundle_grade_id") REFERENCES "sepsis_six_bundle_grades" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE sepsis_six_bundle_grade_flags ALTER COLUMN id SET DEFAULT gen_random_uuid();

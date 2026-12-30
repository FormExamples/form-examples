CREATE TABLE IF NOT EXISTS "us_fmla_wh380e_grade_flags" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "flag_id" varchar NOT NULL DEFAULT '',
    "category" varchar NOT NULL DEFAULT '',
    "priority" varchar NOT NULL DEFAULT '',
    "description" varchar NOT NULL DEFAULT '',
    "suggested_action" varchar NOT NULL DEFAULT '',
    "us_fmla_wh380e_grade_id" uuid NOT NULL,
    CONSTRAINT "fk_us_fmla_wh380e_grade_flags_grade" FOREIGN KEY ("us_fmla_wh380e_grade_id") REFERENCES "us_fmla_wh380e_grades" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE us_fmla_wh380e_grade_flags ALTER COLUMN id SET DEFAULT gen_random_uuid();

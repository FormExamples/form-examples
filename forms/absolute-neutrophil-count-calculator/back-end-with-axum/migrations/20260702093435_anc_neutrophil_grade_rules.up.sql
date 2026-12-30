CREATE TABLE IF NOT EXISTS "anc_neutrophil_grade_rules" (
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
    "anc_neutrophil_grade_id" uuid NOT NULL,
    CONSTRAINT "fk_anc_neutrophil_grade_rules_grade" FOREIGN KEY ("anc_neutrophil_grade_id") REFERENCES "anc_neutrophil_grades" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE anc_neutrophil_grade_rules ALTER COLUMN id SET DEFAULT gen_random_uuid();

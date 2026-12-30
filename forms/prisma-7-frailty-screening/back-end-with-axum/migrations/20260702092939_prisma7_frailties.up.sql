CREATE TABLE IF NOT EXISTS "prisma7_frailties" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "age_over_85" varchar NOT NULL DEFAULT '',
    "male_sex" varchar NOT NULL DEFAULT '',
    "health_limits_activities" varchar NOT NULL DEFAULT '',
    "need_regular_help" varchar NOT NULL DEFAULT '',
    "health_requires_staying_home" varchar NOT NULL DEFAULT '',
    "can_count_on_someone" varchar NOT NULL DEFAULT '',
    "uses_mobility_aid" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_prisma7_frailties_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_prisma7_frailties_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE prisma7_frailties ALTER COLUMN id SET DEFAULT gen_random_uuid();

CREATE TABLE IF NOT EXISTS "stop_bang_screens" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "snoring" varchar NOT NULL DEFAULT '',
    "tired" varchar NOT NULL DEFAULT '',
    "observed_apnoea" varchar NOT NULL DEFAULT '',
    "blood_pressure" varchar NOT NULL DEFAULT '',
    "bmi_over_35" varchar NOT NULL DEFAULT '',
    "age_over_50" varchar NOT NULL DEFAULT '',
    "neck_over_40" varchar NOT NULL DEFAULT '',
    "male_gender" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_stop_bang_screens_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_stop_bang_screens_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE stop_bang_screens ALTER COLUMN id SET DEFAULT gen_random_uuid();

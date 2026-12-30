CREATE TABLE IF NOT EXISTS "findrisc_diabetes_risks" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "age_band" varchar NOT NULL DEFAULT '',
    "bmi_band" varchar NOT NULL DEFAULT '',
    "waist_band" varchar NOT NULL DEFAULT '',
    "daily_activity_30_min" varchar NOT NULL DEFAULT '',
    "daily_fruit_veg" varchar NOT NULL DEFAULT '',
    "antihypertensive_meds" varchar NOT NULL DEFAULT '',
    "history_high_glucose" varchar NOT NULL DEFAULT '',
    "family_history_diabetes" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_findrisc_diabetes_risks_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_findrisc_diabetes_risks_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE findrisc_diabetes_risks ALTER COLUMN id SET DEFAULT gen_random_uuid();

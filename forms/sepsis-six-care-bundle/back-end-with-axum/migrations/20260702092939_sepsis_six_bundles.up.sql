CREATE TABLE IF NOT EXISTS "sepsis_six_bundles" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "oxygen_given" varchar NOT NULL DEFAULT '',
    "blood_cultures_taken" varchar NOT NULL DEFAULT '',
    "iv_antibiotics_given" varchar NOT NULL DEFAULT '',
    "iv_fluids_started" varchar NOT NULL DEFAULT '',
    "lactate_measured" varchar NOT NULL DEFAULT '',
    "urine_output_monitored" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_sepsis_six_bundles_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_sepsis_six_bundles_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE sepsis_six_bundles ALTER COLUMN id SET DEFAULT gen_random_uuid();

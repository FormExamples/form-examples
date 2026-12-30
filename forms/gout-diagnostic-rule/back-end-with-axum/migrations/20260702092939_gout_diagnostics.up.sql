CREATE TABLE IF NOT EXISTS "gout_diagnostics" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "male_sex" varchar NOT NULL DEFAULT '',
    "previous_attack" varchar NOT NULL DEFAULT '',
    "onset_within_1_day" varchar NOT NULL DEFAULT '',
    "joint_redness" varchar NOT NULL DEFAULT '',
    "first_mtp_joint" varchar NOT NULL DEFAULT '',
    "hypertension_or_cvd" varchar NOT NULL DEFAULT '',
    "uric_acid_high" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_gout_diagnostics_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_gout_diagnostics_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE gout_diagnostics ALTER COLUMN id SET DEFAULT gen_random_uuid();

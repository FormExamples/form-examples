CREATE TABLE IF NOT EXISTS "blood_transfusion_records" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "component_type" varchar NOT NULL DEFAULT '',
    "unit_donation_number" varchar NOT NULL DEFAULT '',
    "two_person_id_verified" varchar NOT NULL DEFAULT '',
    "blood_group_compatibility_checked" varchar NOT NULL DEFAULT '',
    "expiry_and_visual_integrity_ok" varchar NOT NULL DEFAULT '',
    "special_requirements_checked" varchar NOT NULL DEFAULT '',
    "informed_consent_documented" varchar NOT NULL DEFAULT '',
    "baseline_obs_recorded" varchar NOT NULL DEFAULT '',
    "fifteen_min_obs_recorded" varchar NOT NULL DEFAULT '',
    "within_four_hour_window" varchar NOT NULL DEFAULT '',
    "reaction_severity" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_blood_transfusion_records_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_blood_transfusion_records_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE blood_transfusion_records ALTER COLUMN id SET DEFAULT gen_random_uuid();

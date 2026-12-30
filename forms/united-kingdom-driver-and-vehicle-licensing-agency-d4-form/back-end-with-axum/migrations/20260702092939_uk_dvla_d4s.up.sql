CREATE TABLE IF NOT EXISTS "uk_dvla_d4s" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "vision_standard_met" varchar NOT NULL DEFAULT '',
    "neurological_clear" varchar NOT NULL DEFAULT '',
    "cardiac_bp_clear" varchar NOT NULL DEFAULT '',
    "sleep_apnoea_controlled" varchar NOT NULL DEFAULT '',
    "psychiatric_substance_clear" varchar NOT NULL DEFAULT '',
    "musculoskeletal_clear" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_uk_dvla_d4s_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_uk_dvla_d4s_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE uk_dvla_d4s ALTER COLUMN id SET DEFAULT gen_random_uuid();

CREATE TABLE IF NOT EXISTS "fena_feurea_calcs" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "serum_sodium_mmol_l" double precision NULL,
    "urine_sodium_mmol_l" double precision NULL,
    "serum_creatinine_umol_l" double precision NULL,
    "urine_creatinine_mmol_l" double precision NULL,
    "serum_urea_mmol_l" double precision NULL,
    "urine_urea_mmol_l" double precision NULL,
    "on_diuretics" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_fena_feurea_calcs_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_fena_feurea_calcs_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE fena_feurea_calcs ALTER COLUMN id SET DEFAULT gen_random_uuid();

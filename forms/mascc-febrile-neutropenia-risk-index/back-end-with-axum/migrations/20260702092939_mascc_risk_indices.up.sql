CREATE TABLE IF NOT EXISTS "mascc_risk_indices" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "burden_of_illness" varchar NOT NULL DEFAULT '',
    "no_hypotension" varchar NOT NULL DEFAULT '',
    "no_copd" varchar NOT NULL DEFAULT '',
    "solid_tumour_or_no_fungal" varchar NOT NULL DEFAULT '',
    "no_dehydration_iv" varchar NOT NULL DEFAULT '',
    "outpatient_status" varchar NOT NULL DEFAULT '',
    "age_under_60" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_mascc_risk_indices_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_mascc_risk_indices_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE mascc_risk_indices ALTER COLUMN id SET DEFAULT gen_random_uuid();

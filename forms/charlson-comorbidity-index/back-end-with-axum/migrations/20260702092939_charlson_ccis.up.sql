CREATE TABLE IF NOT EXISTS "charlson_ccis" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "age_band" varchar NOT NULL DEFAULT '',
    "mi_or_chf_or_pvd" varchar NOT NULL DEFAULT '',
    "cva_dementia_copd" varchar NOT NULL DEFAULT '',
    "diabetes_tier" varchar NOT NULL DEFAULT '',
    "liver_tier" varchar NOT NULL DEFAULT '',
    "renal_disease" varchar NOT NULL DEFAULT '',
    "hemiplegia" varchar NOT NULL DEFAULT '',
    "malignancy_tier" varchar NOT NULL DEFAULT '',
    "aids" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_charlson_ccis_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_charlson_ccis_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE charlson_ccis ALTER COLUMN id SET DEFAULT gen_random_uuid();

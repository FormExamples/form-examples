CREATE TABLE IF NOT EXISTS "diabetes_annual_reviews" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "hba1c_band" varchar NOT NULL DEFAULT '',
    "severe_hypoglycaemia" varchar NOT NULL DEFAULT '',
    "bp_controlled" varchar NOT NULL DEFAULT '',
    "albuminuria_present" varchar NOT NULL DEFAULT '',
    "foot_risk_status" varchar NOT NULL DEFAULT '',
    "retinal_screening_current" varchar NOT NULL DEFAULT '',
    "lipids_and_statin_reviewed" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_diabetes_annual_reviews_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_diabetes_annual_reviews_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE diabetes_annual_reviews ALTER COLUMN id SET DEFAULT gen_random_uuid();

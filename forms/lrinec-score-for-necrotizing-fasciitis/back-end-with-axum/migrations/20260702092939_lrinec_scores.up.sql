CREATE TABLE IF NOT EXISTS "lrinec_scores" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "crp_level" varchar NOT NULL DEFAULT '',
    "wbc_level" varchar NOT NULL DEFAULT '',
    "hb_level" varchar NOT NULL DEFAULT '',
    "sodium_level" varchar NOT NULL DEFAULT '',
    "creatinine_level" varchar NOT NULL DEFAULT '',
    "glucose_level" varchar NOT NULL DEFAULT '',
    "pain_out_of_proportion" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_lrinec_scores_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_lrinec_scores_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE lrinec_scores ALTER COLUMN id SET DEFAULT gen_random_uuid();

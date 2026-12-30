CREATE TABLE IF NOT EXISTS "lee_rcri_scores" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "high_risk_surgery" varchar NOT NULL DEFAULT '',
    "ischaemic_heart_disease" varchar NOT NULL DEFAULT '',
    "heart_failure" varchar NOT NULL DEFAULT '',
    "cerebrovascular_disease" varchar NOT NULL DEFAULT '',
    "insulin_therapy" varchar NOT NULL DEFAULT '',
    "creatinine_over_2" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_lee_rcri_scores_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_lee_rcri_scores_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE lee_rcri_scores ALTER COLUMN id SET DEFAULT gen_random_uuid();

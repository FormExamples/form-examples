CREATE TABLE IF NOT EXISTS "uk_dvla_diab1s" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "licence_group" varchar NOT NULL DEFAULT '',
    "insulin_or_sulphonylurea" varchar NOT NULL DEFAULT '',
    "severe_hypo_past_12_months" varchar NOT NULL DEFAULT '',
    "impaired_hypo_awareness" varchar NOT NULL DEFAULT '',
    "glucose_monitoring_compliant" varchar NOT NULL DEFAULT '',
    "visual_or_neuropathy_complication" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_uk_dvla_diab1s_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_uk_dvla_diab1s_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE uk_dvla_diab1s ALTER COLUMN id SET DEFAULT gen_random_uuid();

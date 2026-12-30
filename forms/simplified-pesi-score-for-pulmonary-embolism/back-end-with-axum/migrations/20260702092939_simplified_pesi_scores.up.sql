CREATE TABLE IF NOT EXISTS "simplified_pesi_scores" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "age_over_80" varchar NOT NULL DEFAULT '',
    "history_of_cancer" varchar NOT NULL DEFAULT '',
    "chronic_cardiopulmonary_disease" varchar NOT NULL DEFAULT '',
    "heart_rate_110_or_more" varchar NOT NULL DEFAULT '',
    "systolic_bp_under_100" varchar NOT NULL DEFAULT '',
    "spo2_under_90" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_simplified_pesi_scores_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_simplified_pesi_scores_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE simplified_pesi_scores ALTER COLUMN id SET DEFAULT gen_random_uuid();

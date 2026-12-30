CREATE TABLE IF NOT EXISTS "mental_capacity_assessments" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "specific_decision" text NOT NULL DEFAULT '',
    "practicable_steps_taken" varchar NOT NULL DEFAULT '',
    "can_understand" varchar NOT NULL DEFAULT '',
    "can_retain" varchar NOT NULL DEFAULT '',
    "can_use_or_weigh" varchar NOT NULL DEFAULT '',
    "can_communicate" varchar NOT NULL DEFAULT '',
    "impairment_present" varchar NOT NULL DEFAULT '',
    "causative_nexus" varchar NOT NULL DEFAULT '',
    "best_interests_considered" varchar NOT NULL DEFAULT '',
    "valid_lpa_or_adrt" varchar NOT NULL DEFAULT '',
    "imca_required" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_mental_capacity_assessments_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_mental_capacity_assessments_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE mental_capacity_assessments ALTER COLUMN id SET DEFAULT gen_random_uuid();

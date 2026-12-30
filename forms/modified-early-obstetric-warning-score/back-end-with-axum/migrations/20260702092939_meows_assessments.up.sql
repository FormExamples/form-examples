CREATE TABLE IF NOT EXISTS "meows_assessments" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "gestation_phase" varchar NOT NULL DEFAULT '',
    "respiratory_rate" integer NULL,
    "oxygen_saturation" integer NULL,
    "temperature_c" double precision NULL,
    "heart_rate" integer NULL,
    "systolic_bp" integer NULL,
    "diastolic_bp" integer NULL,
    "neuro_response" varchar NOT NULL DEFAULT '',
    "proteinuria" varchar NOT NULL DEFAULT '',
    "pain_score" varchar NOT NULL DEFAULT '',
    "lochia_abnormal" varchar NOT NULL DEFAULT '',
    "looks_unwell" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_meows_assessments_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_meows_assessments_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE meows_assessments ALTER COLUMN id SET DEFAULT gen_random_uuid();

CREATE TABLE IF NOT EXISTS "basdai_spa_indices" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "q1_fatigue" double precision NULL,
    "q2_spinal_pain" double precision NULL,
    "q3_peripheral_pain" double precision NULL,
    "q4_enthesitis" double precision NULL,
    "q5_stiffness_severity" double precision NULL,
    "q6_stiffness_duration" double precision NULL,
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_basdai_spa_indices_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_basdai_spa_indices_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE basdai_spa_indices ALTER COLUMN id SET DEFAULT gen_random_uuid();

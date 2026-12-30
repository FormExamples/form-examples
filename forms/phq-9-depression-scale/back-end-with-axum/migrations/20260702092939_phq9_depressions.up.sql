CREATE TABLE IF NOT EXISTS "phq9_depressions" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "q1_anhedonia" varchar NOT NULL DEFAULT '',
    "q2_depressed_mood" varchar NOT NULL DEFAULT '',
    "q3_sleep" varchar NOT NULL DEFAULT '',
    "q4_fatigue" varchar NOT NULL DEFAULT '',
    "q5_appetite" varchar NOT NULL DEFAULT '',
    "q6_guilt" varchar NOT NULL DEFAULT '',
    "q7_concentration" varchar NOT NULL DEFAULT '',
    "q8_psychomotor" varchar NOT NULL DEFAULT '',
    "q9_self_harm" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_phq9_depressions_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_phq9_depressions_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE phq9_depressions ALTER COLUMN id SET DEFAULT gen_random_uuid();

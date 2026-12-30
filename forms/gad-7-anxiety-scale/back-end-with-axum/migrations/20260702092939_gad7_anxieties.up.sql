CREATE TABLE IF NOT EXISTS "gad7_anxieties" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "q1_nervous" varchar NOT NULL DEFAULT '',
    "q2_uncontrollable_worry" varchar NOT NULL DEFAULT '',
    "q3_excessive_worry" varchar NOT NULL DEFAULT '',
    "q4_trouble_relaxing" varchar NOT NULL DEFAULT '',
    "q5_restless" varchar NOT NULL DEFAULT '',
    "q6_irritable" varchar NOT NULL DEFAULT '',
    "q7_afraid" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_gad7_anxieties_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_gad7_anxieties_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE gad7_anxieties ALTER COLUMN id SET DEFAULT gen_random_uuid();

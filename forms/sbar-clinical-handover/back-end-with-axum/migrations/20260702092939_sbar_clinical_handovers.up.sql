CREATE TABLE IF NOT EXISTS "sbar_clinical_handovers" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "situation" text NOT NULL DEFAULT '',
    "background" text NOT NULL DEFAULT '',
    "assessment" text NOT NULL DEFAULT '',
    "recommendation" text NOT NULL DEFAULT '',
    "urgency_level" varchar NOT NULL DEFAULT '',
    "read_back_confirmed" varchar NOT NULL DEFAULT '',
    "critical_results_pending" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_sbar_clinical_handovers_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_sbar_clinical_handovers_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE sbar_clinical_handovers ALTER COLUMN id SET DEFAULT gen_random_uuid();

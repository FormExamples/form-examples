CREATE TABLE IF NOT EXISTS "who_audit_screens" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "q1_frequency" varchar NOT NULL DEFAULT '',
    "q2_typical_units" varchar NOT NULL DEFAULT '',
    "q3_binge_freq" varchar NOT NULL DEFAULT '',
    "q4_impaired_control" varchar NOT NULL DEFAULT '',
    "q5_failed_expectations" varchar NOT NULL DEFAULT '',
    "q6_morning_drink" varchar NOT NULL DEFAULT '',
    "q7_guilt_remorse" varchar NOT NULL DEFAULT '',
    "q8_blackouts" varchar NOT NULL DEFAULT '',
    "q9_alcohol_injury" varchar NOT NULL DEFAULT '',
    "q10_others_concerned" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_who_audit_screens_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_who_audit_screens_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE who_audit_screens ALTER COLUMN id SET DEFAULT gen_random_uuid();

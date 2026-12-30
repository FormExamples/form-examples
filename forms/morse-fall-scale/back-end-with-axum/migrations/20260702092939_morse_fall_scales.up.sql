CREATE TABLE IF NOT EXISTS "morse_fall_scales" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "history_of_falling" varchar NOT NULL DEFAULT '',
    "secondary_diagnosis" varchar NOT NULL DEFAULT '',
    "ambulatory_aid" varchar NOT NULL DEFAULT '',
    "iv_or_heparin_lock" varchar NOT NULL DEFAULT '',
    "gait" varchar NOT NULL DEFAULT '',
    "mental_status" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_morse_fall_scales_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_morse_fall_scales_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE morse_fall_scales ALTER COLUMN id SET DEFAULT gen_random_uuid();

CREATE TABLE IF NOT EXISTS "who5_wellbeing_indices" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "cheerful_good_spirits" varchar NOT NULL DEFAULT '',
    "calm_relaxed" varchar NOT NULL DEFAULT '',
    "active_vigorous" varchar NOT NULL DEFAULT '',
    "woke_fresh_rested" varchar NOT NULL DEFAULT '',
    "daily_life_interesting" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_who5_wellbeing_indices_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_who5_wellbeing_indices_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE who5_wellbeing_indices ALTER COLUMN id SET DEFAULT gen_random_uuid();

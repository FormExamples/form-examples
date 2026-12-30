CREATE TABLE IF NOT EXISTS "canadian_ct_head_rules" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "gcs_under_15_at_2h" varchar NOT NULL DEFAULT '',
    "open_or_depressed_skull_fracture" varchar NOT NULL DEFAULT '',
    "basal_skull_fracture_sign" varchar NOT NULL DEFAULT '',
    "vomiting_two_or_more" varchar NOT NULL DEFAULT '',
    "age_65_or_older" varchar NOT NULL DEFAULT '',
    "retrograde_amnesia_30_min" varchar NOT NULL DEFAULT '',
    "dangerous_mechanism" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_canadian_ct_head_rules_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_canadian_ct_head_rules_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE canadian_ct_head_rules ALTER COLUMN id SET DEFAULT gen_random_uuid();

CREATE TABLE IF NOT EXISTS "pecarn_head_injury_rules" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "age_group" varchar NOT NULL DEFAULT '',
    "gcs_under_15_or_ams" varchar NOT NULL DEFAULT '',
    "palpable_skull_fracture" varchar NOT NULL DEFAULT '',
    "basilar_skull_fracture_sign" varchar NOT NULL DEFAULT '',
    "non_frontal_haematoma" varchar NOT NULL DEFAULT '',
    "loc_five_sec_or_more" varchar NOT NULL DEFAULT '',
    "not_acting_normally_per_parent" varchar NOT NULL DEFAULT '',
    "any_loc" varchar NOT NULL DEFAULT '',
    "history_of_vomiting" varchar NOT NULL DEFAULT '',
    "severe_headache" varchar NOT NULL DEFAULT '',
    "severe_mechanism" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_pecarn_head_injury_rules_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_pecarn_head_injury_rules_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE pecarn_head_injury_rules ALTER COLUMN id SET DEFAULT gen_random_uuid();

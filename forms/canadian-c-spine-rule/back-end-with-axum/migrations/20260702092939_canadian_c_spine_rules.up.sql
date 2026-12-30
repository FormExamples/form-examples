CREATE TABLE IF NOT EXISTS "canadian_c_spine_rules" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "age_65_or_older" varchar NOT NULL DEFAULT '',
    "dangerous_mechanism" varchar NOT NULL DEFAULT '',
    "paraesthesias_in_extremities" varchar NOT NULL DEFAULT '',
    "simple_rear_end_mvc" varchar NOT NULL DEFAULT '',
    "sitting_position_in_ed" varchar NOT NULL DEFAULT '',
    "ambulatory_at_any_time" varchar NOT NULL DEFAULT '',
    "delayed_onset_neck_pain" varchar NOT NULL DEFAULT '',
    "absence_midline_tenderness" varchar NOT NULL DEFAULT '',
    "can_rotate_45_degrees" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_canadian_c_spine_rules_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_canadian_c_spine_rules_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE canadian_c_spine_rules ALTER COLUMN id SET DEFAULT gen_random_uuid();

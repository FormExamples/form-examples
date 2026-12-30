CREATE TABLE IF NOT EXISTS "uk_pip_assessments" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "preparing_food" varchar NOT NULL DEFAULT '',
    "taking_nutrition" varchar NOT NULL DEFAULT '',
    "managing_therapy" varchar NOT NULL DEFAULT '',
    "washing_bathing" varchar NOT NULL DEFAULT '',
    "managing_toilet" varchar NOT NULL DEFAULT '',
    "dressing_undressing" varchar NOT NULL DEFAULT '',
    "communicating_verbally" varchar NOT NULL DEFAULT '',
    "reading_understanding" varchar NOT NULL DEFAULT '',
    "engaging_face_to_face" varchar NOT NULL DEFAULT '',
    "budgeting_decisions" varchar NOT NULL DEFAULT '',
    "planning_following_journeys" varchar NOT NULL DEFAULT '',
    "moving_around" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_uk_pip_assessments_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_uk_pip_assessments_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE uk_pip_assessments ALTER COLUMN id SET DEFAULT gen_random_uuid();

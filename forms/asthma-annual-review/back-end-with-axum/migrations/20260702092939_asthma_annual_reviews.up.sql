CREATE TABLE IF NOT EXISTS "asthma_annual_reviews" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "rcp_difficulty_sleeping" varchar NOT NULL DEFAULT '',
    "rcp_daytime_symptoms" varchar NOT NULL DEFAULT '',
    "rcp_activity_interference" varchar NOT NULL DEFAULT '',
    "saba_overuse" varchar NOT NULL DEFAULT '',
    "oral_steroid_courses" varchar NOT NULL DEFAULT '',
    "ed_or_hospital_admission" varchar NOT NULL DEFAULT '',
    "inhaler_technique_satisfactory" varchar NOT NULL DEFAULT '',
    "action_plan_current" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_asthma_annual_reviews_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_asthma_annual_reviews_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE asthma_annual_reviews ALTER COLUMN id SET DEFAULT gen_random_uuid();

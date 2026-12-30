CREATE TABLE IF NOT EXISTS "us_fmla_wh380es" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "inpatient_care" varchar NOT NULL DEFAULT '',
    "incapacity_plus_treatment" varchar NOT NULL DEFAULT '',
    "pregnancy_or_prenatal" varchar NOT NULL DEFAULT '',
    "chronic_condition" varchar NOT NULL DEFAULT '',
    "permanent_or_multiple_treatments" varchar NOT NULL DEFAULT '',
    "unable_essential_functions" varchar NOT NULL DEFAULT '',
    "leave_schedule_type" varchar NOT NULL DEFAULT '',
    "gina_genetic_info_excluded" varchar NOT NULL DEFAULT '',
    "provider_signed" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_us_fmla_wh380es_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_us_fmla_wh380es_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE us_fmla_wh380es ALTER COLUMN id SET DEFAULT gen_random_uuid();

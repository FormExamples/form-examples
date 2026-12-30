CREATE TABLE IF NOT EXISTS "hbpm_averages" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "day2_sbp" integer NULL,
    "day2_dbp" integer NULL,
    "day3_sbp" integer NULL,
    "day3_dbp" integer NULL,
    "day4_sbp" integer NULL,
    "day4_dbp" integer NULL,
    "day5_sbp" integer NULL,
    "day5_dbp" integer NULL,
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_hbpm_averages_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_hbpm_averages_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE hbpm_averages ALTER COLUMN id SET DEFAULT gen_random_uuid();

CREATE TABLE IF NOT EXISTS "pasi_psoriases" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "head_area" integer NULL,
    "head_severity_sum" integer NULL,
    "upper_area" integer NULL,
    "upper_severity_sum" integer NULL,
    "trunk_area" integer NULL,
    "trunk_severity_sum" integer NULL,
    "lower_area" integer NULL,
    "lower_severity_sum" integer NULL,
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_pasi_psoriases_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_pasi_psoriases_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE pasi_psoriases ALTER COLUMN id SET DEFAULT gen_random_uuid();

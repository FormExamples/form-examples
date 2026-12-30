CREATE TABLE IF NOT EXISTS "duke_ie_criterias" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "pathologic_criteria" varchar NOT NULL DEFAULT '',
    "major_microbiology" varchar NOT NULL DEFAULT '',
    "major_imaging_or_surgical" varchar NOT NULL DEFAULT '',
    "minor_predisposition" varchar NOT NULL DEFAULT '',
    "minor_fever" varchar NOT NULL DEFAULT '',
    "minor_vascular" varchar NOT NULL DEFAULT '',
    "minor_immunologic" varchar NOT NULL DEFAULT '',
    "minor_microbiology" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_duke_ie_criterias_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_duke_ie_criterias_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE duke_ie_criterias ALTER COLUMN id SET DEFAULT gen_random_uuid();

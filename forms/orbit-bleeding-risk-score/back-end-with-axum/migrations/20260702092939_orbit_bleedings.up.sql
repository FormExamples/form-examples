CREATE TABLE IF NOT EXISTS "orbit_bleedings" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "older_age_75" varchar NOT NULL DEFAULT '',
    "reduced_hb_anaemia" varchar NOT NULL DEFAULT '',
    "bleeding_history" varchar NOT NULL DEFAULT '',
    "insufficient_kidney" varchar NOT NULL DEFAULT '',
    "antiplatelet_therapy" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_orbit_bleedings_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_orbit_bleedings_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE orbit_bleedings ALTER COLUMN id SET DEFAULT gen_random_uuid();

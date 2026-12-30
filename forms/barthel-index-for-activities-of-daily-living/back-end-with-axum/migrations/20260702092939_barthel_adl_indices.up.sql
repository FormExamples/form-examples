CREATE TABLE IF NOT EXISTS "barthel_adl_indices" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "feeding" varchar NOT NULL DEFAULT '',
    "bathing" varchar NOT NULL DEFAULT '',
    "grooming" varchar NOT NULL DEFAULT '',
    "dressing" varchar NOT NULL DEFAULT '',
    "bowels" varchar NOT NULL DEFAULT '',
    "bladder" varchar NOT NULL DEFAULT '',
    "toilet_use" varchar NOT NULL DEFAULT '',
    "transfers" varchar NOT NULL DEFAULT '',
    "mobility" varchar NOT NULL DEFAULT '',
    "stairs" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_barthel_adl_indices_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_barthel_adl_indices_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE barthel_adl_indices ALTER COLUMN id SET DEFAULT gen_random_uuid();

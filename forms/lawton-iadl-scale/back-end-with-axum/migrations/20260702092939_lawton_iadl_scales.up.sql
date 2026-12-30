CREATE TABLE IF NOT EXISTS "lawton_iadl_scales" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "telephone" varchar NOT NULL DEFAULT '',
    "shopping" varchar NOT NULL DEFAULT '',
    "food_preparation" varchar NOT NULL DEFAULT '',
    "housekeeping" varchar NOT NULL DEFAULT '',
    "laundry" varchar NOT NULL DEFAULT '',
    "transportation" varchar NOT NULL DEFAULT '',
    "medications" varchar NOT NULL DEFAULT '',
    "finances" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_lawton_iadl_scales_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_lawton_iadl_scales_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE lawton_iadl_scales ALTER COLUMN id SET DEFAULT gen_random_uuid();

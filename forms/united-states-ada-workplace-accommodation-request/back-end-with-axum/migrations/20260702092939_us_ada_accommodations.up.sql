CREATE TABLE IF NOT EXISTS "us_ada_accommodations" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "functional_limitation" text NOT NULL DEFAULT '',
    "requested_accommodation" text NOT NULL DEFAULT '',
    "affects_essential_functions" varchar NOT NULL DEFAULT '',
    "interactive_dialogue_held" varchar NOT NULL DEFAULT '',
    "undue_hardship_claimed" varchar NOT NULL DEFAULT '',
    "confidential_file_separated" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_us_ada_accommodations_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_us_ada_accommodations_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE us_ada_accommodations ALTER COLUMN id SET DEFAULT gen_random_uuid();

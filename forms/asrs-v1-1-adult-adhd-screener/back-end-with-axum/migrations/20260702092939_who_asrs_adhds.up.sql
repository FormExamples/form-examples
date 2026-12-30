CREATE TABLE IF NOT EXISTS "who_asrs_adhds" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "a1_wrap_up_details" varchar NOT NULL DEFAULT '',
    "a2_organization" varchar NOT NULL DEFAULT '',
    "a3_appointments" varchar NOT NULL DEFAULT '',
    "a4_avoid_thought_tasks" varchar NOT NULL DEFAULT '',
    "a5_fidget" varchar NOT NULL DEFAULT '',
    "a6_overly_active" varchar NOT NULL DEFAULT '',
    "part_b_shaded_count" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_who_asrs_adhds_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_who_asrs_adhds_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE who_asrs_adhds ALTER COLUMN id SET DEFAULT gen_random_uuid();

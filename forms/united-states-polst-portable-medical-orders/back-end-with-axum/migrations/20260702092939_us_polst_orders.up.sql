CREATE TABLE IF NOT EXISTS "us_polst_orders" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "cpr_order" varchar NOT NULL DEFAULT '',
    "medical_interventions" varchar NOT NULL DEFAULT '',
    "artificial_nutrition" varchar NOT NULL DEFAULT '',
    "clinician_signed" varchar NOT NULL DEFAULT '',
    "patient_or_surrogate_signed" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_us_polst_orders_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_us_polst_orders_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE us_polst_orders ALTER COLUMN id SET DEFAULT gen_random_uuid();

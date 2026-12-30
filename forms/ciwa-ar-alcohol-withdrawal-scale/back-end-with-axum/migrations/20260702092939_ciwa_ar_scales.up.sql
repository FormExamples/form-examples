CREATE TABLE IF NOT EXISTS "ciwa_ar_scales" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "nausea_vomiting" varchar NOT NULL DEFAULT '',
    "tremor" varchar NOT NULL DEFAULT '',
    "paroxysmal_sweats" varchar NOT NULL DEFAULT '',
    "anxiety" varchar NOT NULL DEFAULT '',
    "agitation" varchar NOT NULL DEFAULT '',
    "tactile_disturbances" varchar NOT NULL DEFAULT '',
    "auditory_disturbances" varchar NOT NULL DEFAULT '',
    "visual_disturbances" varchar NOT NULL DEFAULT '',
    "headache" varchar NOT NULL DEFAULT '',
    "orientation" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_ciwa_ar_scales_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_ciwa_ar_scales_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE ciwa_ar_scales ALTER COLUMN id SET DEFAULT gen_random_uuid();

CREATE TABLE IF NOT EXISTS "cows_withdrawal_scales" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "resting_pulse" varchar NOT NULL DEFAULT '',
    "sweating" varchar NOT NULL DEFAULT '',
    "restlessness" varchar NOT NULL DEFAULT '',
    "pupil_size" varchar NOT NULL DEFAULT '',
    "bone_joint_aches" varchar NOT NULL DEFAULT '',
    "runny_nose_tearing" varchar NOT NULL DEFAULT '',
    "gi_upset" varchar NOT NULL DEFAULT '',
    "tremor" varchar NOT NULL DEFAULT '',
    "yawning" varchar NOT NULL DEFAULT '',
    "anxiety_irritability" varchar NOT NULL DEFAULT '',
    "gooseflesh_skin" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_cows_withdrawal_scales_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_cows_withdrawal_scales_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE cows_withdrawal_scales ALTER COLUMN id SET DEFAULT gen_random_uuid();

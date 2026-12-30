CREATE TABLE IF NOT EXISTS "ipss_luts_scores" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "q1_incomplete_emptying" varchar NOT NULL DEFAULT '',
    "q2_frequency" varchar NOT NULL DEFAULT '',
    "q3_intermittency" varchar NOT NULL DEFAULT '',
    "q4_urgency" varchar NOT NULL DEFAULT '',
    "q5_weak_stream" varchar NOT NULL DEFAULT '',
    "q6_straining" varchar NOT NULL DEFAULT '',
    "q7_nocturia" varchar NOT NULL DEFAULT '',
    "q8_quality_of_life" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_ipss_luts_scores_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_ipss_luts_scores_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE ipss_luts_scores ALTER COLUMN id SET DEFAULT gen_random_uuid();

CREATE TABLE IF NOT EXISTS "adult_safeguarding_referrals" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "has_care_needs" varchar NOT NULL DEFAULT '',
    "experiencing_abuse_or_neglect" varchar NOT NULL DEFAULT '',
    "unable_to_protect_self" varchar NOT NULL DEFAULT '',
    "abuse_type" varchar NOT NULL DEFAULT '',
    "immediate_danger" varchar NOT NULL DEFAULT '',
    "suspected_crime" varchar NOT NULL DEFAULT '',
    "others_at_risk" varchar NOT NULL DEFAULT '',
    "coercion_or_duress" varchar NOT NULL DEFAULT '',
    "adult_consent_given" varchar NOT NULL DEFAULT '',
    "desired_outcome" text NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_adult_safeguarding_referrals_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_adult_safeguarding_referrals_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE adult_safeguarding_referrals ALTER COLUMN id SET DEFAULT gen_random_uuid();

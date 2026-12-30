CREATE TABLE IF NOT EXISTS "adverse_drug_reactions" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "status" varchar NOT NULL DEFAULT 'draft',
    "patient_identifier" varchar NOT NULL DEFAULT '',
    "assessed_at" timestamp with time zone NULL,
    "care_setting" varchar NOT NULL DEFAULT '',
    "suspected_drug" varchar NOT NULL DEFAULT '',
    "seriousness" varchar NOT NULL DEFAULT '',
    "prior_conclusive_reports" varchar NOT NULL DEFAULT '',
    "appeared_after_drug" varchar NOT NULL DEFAULT '',
    "improved_on_discontinuation" varchar NOT NULL DEFAULT '',
    "reappeared_on_rechallenge" varchar NOT NULL DEFAULT '',
    "alternative_causes_present" varchar NOT NULL DEFAULT '',
    "reappeared_with_placebo" varchar NOT NULL DEFAULT '',
    "toxic_drug_concentration" varchar NOT NULL DEFAULT '',
    "dose_response_relationship" varchar NOT NULL DEFAULT '',
    "similar_prior_reaction" varchar NOT NULL DEFAULT '',
    "confirmed_by_objective_evidence" varchar NOT NULL DEFAULT '',
    "clinical_notes" text NOT NULL DEFAULT '',
    "patient_id" uuid NOT NULL,
    "clinician_id" uuid NULL,
    CONSTRAINT "fk_adverse_drug_reactions_patient" FOREIGN KEY ("patient_id") REFERENCES "patients" (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fk_adverse_drug_reactions_clinician" FOREIGN KEY ("clinician_id") REFERENCES "clinicians" (id) ON DELETE SET NULL ON UPDATE NO ACTION
);

ALTER TABLE adverse_drug_reactions ALTER COLUMN id SET DEFAULT gen_random_uuid();

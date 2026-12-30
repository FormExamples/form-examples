-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "pulmonary_embolism_rule_out_criteria_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "pulmonary_embolism_rule_out_criteria_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

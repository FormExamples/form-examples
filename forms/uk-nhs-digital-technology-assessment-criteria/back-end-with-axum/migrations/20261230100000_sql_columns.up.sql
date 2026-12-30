-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "uk_nhs_digital_technology_assessment_criteria_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "uk_nhs_digital_technology_assessment_criteria_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "pre_operative_assessment_by_clinician_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "pre_operative_assessment_by_clinician_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

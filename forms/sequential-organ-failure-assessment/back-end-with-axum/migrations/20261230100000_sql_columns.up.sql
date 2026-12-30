-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "sequential_organ_failure_assessment_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "sequential_organ_failure_assessment_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "diabetes_podiatry_assessment_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "diabetes_podiatry_assessment_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

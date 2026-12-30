-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "confusion_assessment_method_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "confusion_assessment_method_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

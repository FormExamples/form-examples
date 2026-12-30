-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "cataract_diagnostic_evaluation_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "cataract_diagnostic_evaluation_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

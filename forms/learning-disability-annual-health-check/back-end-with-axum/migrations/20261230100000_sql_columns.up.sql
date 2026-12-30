-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "learning_disability_annual_health_check_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "learning_disability_annual_health_check_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

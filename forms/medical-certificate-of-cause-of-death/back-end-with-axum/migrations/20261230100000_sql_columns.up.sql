-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "medical_certificate_of_cause_of_death_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "medical_certificate_of_cause_of_death_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

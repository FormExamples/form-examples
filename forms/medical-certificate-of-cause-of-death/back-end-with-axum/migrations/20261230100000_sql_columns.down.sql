-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "medical_certificate_of_cause_of_death_grades" DROP COLUMN "missing_items";
ALTER TABLE "medical_certificate_of_cause_of_death_grades" DROP COLUMN "provisional";

-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "cervical_screening_grades" DROP COLUMN "missing_items";
ALTER TABLE "cervical_screening_grades" DROP COLUMN "provisional";

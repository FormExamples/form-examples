-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "dietic_assessment_grades" DROP COLUMN "missing_items";
ALTER TABLE "dietic_assessment_grades" DROP COLUMN "provisional";

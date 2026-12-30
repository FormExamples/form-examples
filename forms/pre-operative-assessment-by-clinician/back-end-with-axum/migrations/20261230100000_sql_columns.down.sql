-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "pre_operative_assessment_by_clinician_grades" DROP COLUMN "missing_items";
ALTER TABLE "pre_operative_assessment_by_clinician_grades" DROP COLUMN "provisional";

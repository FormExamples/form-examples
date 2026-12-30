-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "sequential_organ_failure_assessment_grades" DROP COLUMN "missing_items";
ALTER TABLE "sequential_organ_failure_assessment_grades" DROP COLUMN "provisional";

-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "confusion_assessment_method_grades" DROP COLUMN "missing_items";
ALTER TABLE "confusion_assessment_method_grades" DROP COLUMN "provisional";

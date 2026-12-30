-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "curb_65_pneumonia_severity_score_grades" DROP COLUMN "missing_items";
ALTER TABLE "curb_65_pneumonia_severity_score_grades" DROP COLUMN "provisional";

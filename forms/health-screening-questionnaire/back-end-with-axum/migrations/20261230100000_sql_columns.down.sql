-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "health_screening_questionnaire_grades" DROP COLUMN "missing_items";
ALTER TABLE "health_screening_questionnaire_grades" DROP COLUMN "provisional";

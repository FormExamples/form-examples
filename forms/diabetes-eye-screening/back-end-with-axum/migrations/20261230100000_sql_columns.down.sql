-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "diabetes_eye_screening_grades" DROP COLUMN "missing_items";
ALTER TABLE "diabetes_eye_screening_grades" DROP COLUMN "provisional";

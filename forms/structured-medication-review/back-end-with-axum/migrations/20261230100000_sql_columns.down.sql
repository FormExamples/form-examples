-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "structured_medication_review_grades" DROP COLUMN "missing_items";
ALTER TABLE "structured_medication_review_grades" DROP COLUMN "provisional";

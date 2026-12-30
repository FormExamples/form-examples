-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "allergy_skin_test_result_grades" DROP COLUMN "missing_items";
ALTER TABLE "allergy_skin_test_result_grades" DROP COLUMN "provisional";

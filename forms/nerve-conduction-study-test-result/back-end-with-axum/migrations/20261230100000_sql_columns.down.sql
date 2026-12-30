-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "nerve_conduction_study_test_result_grades" DROP COLUMN "missing_items";
ALTER TABLE "nerve_conduction_study_test_result_grades" DROP COLUMN "provisional";

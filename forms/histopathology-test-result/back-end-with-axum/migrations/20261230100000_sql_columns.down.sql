-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "histopathology_test_result_grades" DROP COLUMN "missing_items";
ALTER TABLE "histopathology_test_result_grades" DROP COLUMN "provisional";

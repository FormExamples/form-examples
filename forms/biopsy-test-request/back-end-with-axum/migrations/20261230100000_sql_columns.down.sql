-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "biopsy_test_request_grades" DROP COLUMN "missing_items";
ALTER TABLE "biopsy_test_request_grades" DROP COLUMN "provisional";

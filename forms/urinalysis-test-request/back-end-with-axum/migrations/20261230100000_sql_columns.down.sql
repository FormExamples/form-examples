-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "urinalysis_test_request_grades" DROP COLUMN "missing_items";
ALTER TABLE "urinalysis_test_request_grades" DROP COLUMN "provisional";

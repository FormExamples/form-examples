-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "coagulation_test_request_grades" DROP COLUMN "missing_items";
ALTER TABLE "coagulation_test_request_grades" DROP COLUMN "provisional";

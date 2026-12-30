-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "nuclear_medicine_test_request_grades" DROP COLUMN "missing_items";
ALTER TABLE "nuclear_medicine_test_request_grades" DROP COLUMN "provisional";

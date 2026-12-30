-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "bronchoscopy_test_request_grades" DROP COLUMN "missing_items";
ALTER TABLE "bronchoscopy_test_request_grades" DROP COLUMN "provisional";

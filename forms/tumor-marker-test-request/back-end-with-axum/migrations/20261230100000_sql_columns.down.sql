-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "tumor_marker_test_request_grades" DROP COLUMN "missing_items";
ALTER TABLE "tumor_marker_test_request_grades" DROP COLUMN "provisional";

-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "cardiology_request_grades" DROP COLUMN "missing_items";
ALTER TABLE "cardiology_request_grades" DROP COLUMN "provisional";

-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "anaesthetic_record_grades" DROP COLUMN "missing_items";
ALTER TABLE "anaesthetic_record_grades" DROP COLUMN "provisional";

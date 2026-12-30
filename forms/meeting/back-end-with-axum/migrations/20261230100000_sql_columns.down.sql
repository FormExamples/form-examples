-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "meeting_grades" DROP COLUMN "missing_items";
ALTER TABLE "meeting_grades" DROP COLUMN "provisional";

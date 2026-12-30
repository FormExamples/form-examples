-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "issue_tracker_grades" DROP COLUMN "missing_items";
ALTER TABLE "issue_tracker_grades" DROP COLUMN "provisional";

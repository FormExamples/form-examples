-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "history_and_physical_examination_grades" DROP COLUMN "missing_items";
ALTER TABLE "history_and_physical_examination_grades" DROP COLUMN "provisional";

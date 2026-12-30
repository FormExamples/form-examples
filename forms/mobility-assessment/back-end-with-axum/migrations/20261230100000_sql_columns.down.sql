-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "grades" DROP COLUMN "missing_items";
ALTER TABLE "grades" DROP COLUMN "provisional";

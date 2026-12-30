-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "partogram_grades" DROP COLUMN "missing_items";
ALTER TABLE "partogram_grades" DROP COLUMN "provisional";

-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "apgar_score_grades" DROP COLUMN "missing_items";
ALTER TABLE "apgar_score_grades" DROP COLUMN "provisional";

-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "paediatric_early_warning_score_grades" DROP COLUMN "missing_items";
ALTER TABLE "paediatric_early_warning_score_grades" DROP COLUMN "provisional";

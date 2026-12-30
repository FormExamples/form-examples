-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "national_early_warning_score_2_grades" DROP COLUMN "missing_items";
ALTER TABLE "national_early_warning_score_2_grades" DROP COLUMN "provisional";

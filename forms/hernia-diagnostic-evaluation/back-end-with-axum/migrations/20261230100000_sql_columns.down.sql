-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "hernia_diagnostic_evaluation_grades" DROP COLUMN "missing_items";
ALTER TABLE "hernia_diagnostic_evaluation_grades" DROP COLUMN "provisional";

-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "outpatient_outcome_grades" DROP COLUMN "missing_items";
ALTER TABLE "outpatient_outcome_grades" DROP COLUMN "provisional";

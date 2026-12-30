-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "medication_reconciliation_grades" DROP COLUMN "missing_items";
ALTER TABLE "medication_reconciliation_grades" DROP COLUMN "provisional";

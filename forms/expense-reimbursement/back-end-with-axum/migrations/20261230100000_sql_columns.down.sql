-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "expense_reimbursement_grades" DROP COLUMN "missing_items";
ALTER TABLE "expense_reimbursement_grades" DROP COLUMN "provisional";

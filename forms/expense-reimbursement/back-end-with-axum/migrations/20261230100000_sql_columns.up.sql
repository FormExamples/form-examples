-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "expense_reimbursement_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "expense_reimbursement_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

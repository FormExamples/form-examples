-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "audit_c_grades" DROP COLUMN "missing_items";
ALTER TABLE "audit_c_grades" DROP COLUMN "provisional";

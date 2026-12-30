-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "eye_prescription_grades" DROP COLUMN "missing_items";
ALTER TABLE "eye_prescription_grades" DROP COLUMN "provisional";

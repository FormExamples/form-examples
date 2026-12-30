-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "medical_fit_note_grades" DROP COLUMN "missing_items";
ALTER TABLE "medical_fit_note_grades" DROP COLUMN "provisional";

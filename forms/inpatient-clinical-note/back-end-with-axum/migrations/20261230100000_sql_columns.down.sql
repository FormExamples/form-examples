-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "inpatient_clinical_note_grades" DROP COLUMN "missing_items";
ALTER TABLE "inpatient_clinical_note_grades" DROP COLUMN "provisional";

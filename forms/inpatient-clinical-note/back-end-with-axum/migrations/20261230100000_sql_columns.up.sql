-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "inpatient_clinical_note_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "inpatient_clinical_note_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

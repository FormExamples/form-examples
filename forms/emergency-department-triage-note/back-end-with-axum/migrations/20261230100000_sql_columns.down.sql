-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "emergency_department_triage_note_grades" DROP COLUMN "missing_items";
ALTER TABLE "emergency_department_triage_note_grades" DROP COLUMN "provisional";

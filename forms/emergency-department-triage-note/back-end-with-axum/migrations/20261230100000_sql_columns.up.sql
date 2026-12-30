-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "emergency_department_triage_note_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "emergency_department_triage_note_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

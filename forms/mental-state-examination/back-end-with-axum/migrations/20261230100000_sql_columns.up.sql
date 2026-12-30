-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "mental_state_examination_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "mental_state_examination_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

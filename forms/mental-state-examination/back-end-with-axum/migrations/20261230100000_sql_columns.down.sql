-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "mental_state_examination_grades" DROP COLUMN "missing_items";
ALTER TABLE "mental_state_examination_grades" DROP COLUMN "provisional";

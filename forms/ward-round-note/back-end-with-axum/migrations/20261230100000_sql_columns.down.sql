-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "ward_round_note_grades" DROP COLUMN "missing_items";
ALTER TABLE "ward_round_note_grades" DROP COLUMN "provisional";

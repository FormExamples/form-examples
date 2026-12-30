-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "prev_med_waiting_list_card_grades" DROP COLUMN "missing_items";
ALTER TABLE "prev_med_waiting_list_card_grades" DROP COLUMN "provisional";

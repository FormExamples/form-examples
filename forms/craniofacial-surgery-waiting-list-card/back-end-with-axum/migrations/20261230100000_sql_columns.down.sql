-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "cranio_surgery_waiting_list_card_grades" DROP COLUMN "missing_items";
ALTER TABLE "cranio_surgery_waiting_list_card_grades" DROP COLUMN "provisional";

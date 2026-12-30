-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "infect_dis_waiting_list_card_grades" DROP COLUMN "missing_items";
ALTER TABLE "infect_dis_waiting_list_card_grades" DROP COLUMN "provisional";

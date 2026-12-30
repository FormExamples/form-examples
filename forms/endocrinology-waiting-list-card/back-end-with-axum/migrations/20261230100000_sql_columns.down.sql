-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "endocrinology_waiting_list_card_grades" DROP COLUMN "missing_items";
ALTER TABLE "endocrinology_waiting_list_card_grades" DROP COLUMN "provisional";

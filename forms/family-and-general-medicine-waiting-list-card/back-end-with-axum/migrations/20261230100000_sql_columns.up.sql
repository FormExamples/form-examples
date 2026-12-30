-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "family_general_waiting_list_card_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "family_general_waiting_list_card_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

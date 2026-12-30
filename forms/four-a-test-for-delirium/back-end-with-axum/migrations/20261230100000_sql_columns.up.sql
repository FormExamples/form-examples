-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "four_a_test_for_delirium_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "four_a_test_for_delirium_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

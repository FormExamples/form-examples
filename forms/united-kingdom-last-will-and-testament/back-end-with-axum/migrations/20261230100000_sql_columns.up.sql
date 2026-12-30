-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "united_kingdom_last_will_and_testament_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "united_kingdom_last_will_and_testament_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "epilepsy_review_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "epilepsy_review_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

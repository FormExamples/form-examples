-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "chronic_obstructive_pulmonary_disease_review_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "chronic_obstructive_pulmonary_disease_review_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

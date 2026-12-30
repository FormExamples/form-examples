-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "national_early_warning_score_2_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "national_early_warning_score_2_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

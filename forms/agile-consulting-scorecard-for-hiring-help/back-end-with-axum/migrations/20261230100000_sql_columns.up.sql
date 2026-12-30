-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "agile_consulting_scorecard_for_hiring_help_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "agile_consulting_scorecard_for_hiring_help_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

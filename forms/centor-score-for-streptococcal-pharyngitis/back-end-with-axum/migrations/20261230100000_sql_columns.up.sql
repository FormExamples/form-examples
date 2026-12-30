-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "centor_score_for_streptococcal_pharyngitis_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "centor_score_for_streptococcal_pharyngitis_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

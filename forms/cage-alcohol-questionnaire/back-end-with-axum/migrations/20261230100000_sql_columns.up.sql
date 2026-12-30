-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "cage_alcohol_questionnaire_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "cage_alcohol_questionnaire_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

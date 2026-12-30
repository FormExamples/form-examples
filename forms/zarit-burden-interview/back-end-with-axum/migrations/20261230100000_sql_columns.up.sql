-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "zarit_burden_interview_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "zarit_burden_interview_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

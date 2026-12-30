-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "rockall_score_for_upper_gastrointestinal_bleeding_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "rockall_score_for_upper_gastrointestinal_bleeding_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "ottawa_knee_rule_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "ottawa_knee_rule_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "has_bled_score_for_major_bleeding_risk_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "has_bled_score_for_major_bleeding_risk_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

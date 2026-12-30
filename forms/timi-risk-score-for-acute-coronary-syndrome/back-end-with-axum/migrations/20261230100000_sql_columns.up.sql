-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "timi_risk_score_for_acute_coronary_syndrome_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "timi_risk_score_for_acute_coronary_syndrome_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

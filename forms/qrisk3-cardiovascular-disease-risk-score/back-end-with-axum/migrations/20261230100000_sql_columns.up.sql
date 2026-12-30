-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "qrisk3_cardiovascular_disease_risk_score_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "qrisk3_cardiovascular_disease_risk_score_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

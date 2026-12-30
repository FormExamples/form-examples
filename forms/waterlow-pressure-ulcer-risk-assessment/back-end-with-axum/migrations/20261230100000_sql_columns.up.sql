-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "waterlow_pressure_ulcer_risk_assessment_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "waterlow_pressure_ulcer_risk_assessment_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

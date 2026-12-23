-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "assessments" DROP CONSTRAINT IF EXISTS "assessments_rcri_high_risk_surgery_length";
ALTER TABLE "assessments" DROP CONSTRAINT IF EXISTS "assessments_rcri_high_risk_surgery_check";
ALTER TABLE "assessments" DROP COLUMN "rcri_high_risk_surgery";

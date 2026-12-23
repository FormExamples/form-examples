-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "assessments" DROP CONSTRAINT IF EXISTS "assessments_clinical_frailty_scale_length";
ALTER TABLE "assessments" DROP CONSTRAINT IF EXISTS "assessments_clinical_frailty_scale_check";
ALTER TABLE "assessments" DROP COLUMN "clinical_frailty_scale";

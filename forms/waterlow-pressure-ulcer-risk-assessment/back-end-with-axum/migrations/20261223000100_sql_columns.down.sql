-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" DROP CONSTRAINT IF EXISTS "waterlow_pressure_ulcer_risk_assessments_eating_poorly_length";
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" DROP CONSTRAINT IF EXISTS "waterlow_pressure_ulcer_risk_assessments_weight_loss_a_5693f24e";
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" DROP CONSTRAINT IF EXISTS "waterlow_pressure_ulcer_risk_assessments_recent_weight_30a3c776";
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" DROP CONSTRAINT IF EXISTS "waterlow_pressure_ulcer_risk_assessments_eating_poorly_check";
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" DROP CONSTRAINT IF EXISTS "waterlow_pressure_ulcer_risk_assessments_weight_loss_a_c61bbbe3";
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" DROP CONSTRAINT IF EXISTS "waterlow_pressure_ulcer_risk_assessments_recent_weight_49b8437a";
ALTER TABLE "waterlow_pressure_ulcer_risk_assessment_grades" DROP COLUMN "nutrition_points";
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" DROP COLUMN "eating_poorly";
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" DROP COLUMN "weight_loss_amount";
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" DROP COLUMN "recent_weight_loss";

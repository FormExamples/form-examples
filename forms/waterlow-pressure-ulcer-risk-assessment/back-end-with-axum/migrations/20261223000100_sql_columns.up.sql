-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" ADD COLUMN "recent_weight_loss" varchar DEFAULT '' NOT NULL;
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" ADD COLUMN "weight_loss_amount" varchar DEFAULT '' NOT NULL;
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" ADD COLUMN "eating_poorly" varchar DEFAULT '' NOT NULL;
ALTER TABLE "waterlow_pressure_ulcer_risk_assessment_grades" ADD COLUMN "nutrition_points" integer;
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" ADD CONSTRAINT "waterlow_pressure_ulcer_risk_assessments_recent_weight_49b8437a" CHECK (recent_weight_loss IN ('no', 'yes', 'unsure', '')) NOT VALID;
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" ADD CONSTRAINT "waterlow_pressure_ulcer_risk_assessments_weight_loss_a_c61bbbe3" CHECK (weight_loss_amount IN ('0-5-to-5-kg', '5-to-10-kg', '10-to-15-kg', 'over-15-kg', 'unsure', '')) NOT VALID;
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" ADD CONSTRAINT "waterlow_pressure_ulcer_risk_assessments_eating_poorly_check" CHECK (eating_poorly IN ('no', 'yes', '')) NOT VALID;
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" ADD CONSTRAINT "waterlow_pressure_ulcer_risk_assessments_recent_weight_30a3c776" CHECK (char_length("recent_weight_loss") <= 10) NOT VALID;
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" ADD CONSTRAINT "waterlow_pressure_ulcer_risk_assessments_weight_loss_a_5693f24e" CHECK (char_length("weight_loss_amount") <= 20) NOT VALID;
ALTER TABLE "waterlow_pressure_ulcer_risk_assessments" ADD CONSTRAINT "waterlow_pressure_ulcer_risk_assessments_eating_poorly_length" CHECK (char_length("eating_poorly") <= 5) NOT VALID;

ALTER TABLE "homa_ir_calcs" DROP CONSTRAINT IF EXISTS "homa_ir_calcs_fasting_glucose_mmol_l_check";
ALTER TABLE "homa_ir_calcs" ADD CONSTRAINT "homa_ir_calcs_fasting_glucose_mmol_l_check" CHECK (fasting_glucose_mmol_l IS NULL OR fasting_glucose_mmol_l BETWEEN 2.0 AND 30.0) NOT VALID;

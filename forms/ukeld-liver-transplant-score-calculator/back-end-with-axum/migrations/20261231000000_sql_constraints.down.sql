ALTER TABLE "ukeld_liver_scores" DROP CONSTRAINT IF EXISTS "ukeld_liver_scores_sodium_mmol_l_check";
ALTER TABLE "ukeld_liver_scores" DROP CONSTRAINT IF EXISTS "ukeld_liver_scores_inr_check";
ALTER TABLE "ukeld_liver_scores" ADD CONSTRAINT "ukeld_liver_scores_inr_check" CHECK (inr IS NULL OR inr BETWEEN 0.8 AND 12.0) NOT VALID;
ALTER TABLE "ukeld_liver_scores" ADD CONSTRAINT "ukeld_liver_scores_sodium_mmol_l_check" CHECK (sodium_mmol_l IS NULL OR sodium_mmol_l BETWEEN 110 AND 160) NOT VALID;

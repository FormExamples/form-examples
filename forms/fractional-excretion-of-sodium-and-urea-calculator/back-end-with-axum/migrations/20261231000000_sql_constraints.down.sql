ALTER TABLE "fena_feurea_calcs" DROP CONSTRAINT IF EXISTS "fena_feurea_calcs_serum_sodium_mmol_l_check";
ALTER TABLE "fena_feurea_calcs" ADD CONSTRAINT "fena_feurea_calcs_serum_sodium_mmol_l_check" CHECK (serum_sodium_mmol_l IS NULL OR serum_sodium_mmol_l BETWEEN 100 AND 190) NOT VALID;

ALTER TABLE "free_water_deficits" DROP CONSTRAINT IF EXISTS "free_water_deficits_serum_sodium_mmol_l_check";
ALTER TABLE "free_water_deficits" ADD CONSTRAINT "free_water_deficits_serum_sodium_mmol_l_check" CHECK (serum_sodium_mmol_l IS NULL OR serum_sodium_mmol_l BETWEEN 120 AND 200) NOT VALID;

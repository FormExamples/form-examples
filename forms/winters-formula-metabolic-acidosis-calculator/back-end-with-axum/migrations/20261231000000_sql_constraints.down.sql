ALTER TABLE "winters_acidoses" DROP CONSTRAINT IF EXISTS "winters_acidoses_bicarbonate_mmol_l_check";
ALTER TABLE "winters_acidoses" ADD CONSTRAINT "winters_acidoses_bicarbonate_mmol_l_check" CHECK (bicarbonate_mmol_l IS NULL OR bicarbonate_mmol_l BETWEEN 2 AND 30) NOT VALID;

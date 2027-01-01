ALTER TABLE "ca_po4_ckd_mbds" DROP CONSTRAINT IF EXISTS "ca_po4_ckd_mbds_corrected_calcium_mmol_l_check";
ALTER TABLE "ca_po4_ckd_mbds" ADD CONSTRAINT "ca_po4_ckd_mbds_corrected_calcium_mmol_l_check" CHECK (corrected_calcium_mmol_l IS NULL OR corrected_calcium_mmol_l BETWEEN 1.0 AND 4.5) NOT VALID;

ALTER TABLE "map_shock_indices" DROP CONSTRAINT IF EXISTS "map_shock_indices_heart_rate_bpm_check";
ALTER TABLE "map_shock_indices" DROP CONSTRAINT IF EXISTS "map_shock_indices_diastolic_bp_mm_hg_check";
ALTER TABLE "map_shock_indices" DROP CONSTRAINT IF EXISTS "map_shock_indices_systolic_bp_mm_hg_check";
ALTER TABLE "map_shock_indices" ADD CONSTRAINT "map_shock_indices_systolic_bp_mm_hg_check" CHECK (systolic_bp_mm_hg IS NULL OR systolic_bp_mm_hg BETWEEN 40 AND 280) NOT VALID;
ALTER TABLE "map_shock_indices" ADD CONSTRAINT "map_shock_indices_diastolic_bp_mm_hg_check" CHECK (diastolic_bp_mm_hg IS NULL OR diastolic_bp_mm_hg BETWEEN 20 AND 180) NOT VALID;
ALTER TABLE "map_shock_indices" ADD CONSTRAINT "map_shock_indices_heart_rate_bpm_check" CHECK (heart_rate_bpm IS NULL OR heart_rate_bpm BETWEEN 25 AND 240) NOT VALID;

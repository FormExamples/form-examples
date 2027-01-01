ALTER TABLE "karvonen_hr_zones" DROP CONSTRAINT IF EXISTS "karvonen_hr_zones_target_intensity_pct_check";
ALTER TABLE "karvonen_hr_zones" ADD CONSTRAINT "karvonen_hr_zones_target_intensity_pct_check" CHECK (target_intensity_pct IS NULL OR target_intensity_pct BETWEEN 40 AND 95) NOT VALID;

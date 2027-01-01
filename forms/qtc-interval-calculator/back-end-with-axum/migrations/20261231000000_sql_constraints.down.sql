ALTER TABLE "qtc_calculations" DROP CONSTRAINT IF EXISTS "qtc_calculations_heart_rate_bpm_check";
ALTER TABLE "qtc_calculations" ADD CONSTRAINT "qtc_calculations_heart_rate_bpm_check" CHECK (heart_rate_bpm IS NULL OR heart_rate_bpm BETWEEN 25 AND 250) NOT VALID;

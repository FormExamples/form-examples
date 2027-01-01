ALTER TABLE "blood_pressures" DROP CONSTRAINT IF EXISTS "blood_pressures_diastolic_bp_check";
ALTER TABLE "blood_pressures" DROP CONSTRAINT IF EXISTS "blood_pressures_systolic_bp_check";
ALTER TABLE "blood_pressures" ADD CONSTRAINT "blood_pressures_systolic_bp_check" CHECK (systolic_bp IS NULL OR (systolic_bp >= 50 AND systolic_bp <= 300)) NOT VALID;
ALTER TABLE "blood_pressures" ADD CONSTRAINT "blood_pressures_diastolic_bp_check" CHECK (diastolic_bp IS NULL OR (diastolic_bp >= 30 AND diastolic_bp <= 200)) NOT VALID;

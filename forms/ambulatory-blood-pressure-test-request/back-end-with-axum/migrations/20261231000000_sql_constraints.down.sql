ALTER TABLE "ambulatory_blood_pressure_test_requests" DROP CONSTRAINT IF EXISTS "ambulatory_blood_pressure_test_requests_clinic_bp_syst_13359c92";
ALTER TABLE "ambulatory_blood_pressure_test_requests" ADD CONSTRAINT "ambulatory_blood_pressure_test_requests_clinic_bp_syst_13359c92" CHECK (clinic_bp_systolic IS NULL OR clinic_bp_systolic BETWEEN 50 AND 300) NOT VALID;

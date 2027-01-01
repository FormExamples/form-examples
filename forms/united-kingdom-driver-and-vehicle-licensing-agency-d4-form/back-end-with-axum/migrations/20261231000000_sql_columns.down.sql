-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "uk_dvla_d4s" DROP CONSTRAINT IF EXISTS "uk_dvla_d4s_diabetes_status_length";
ALTER TABLE "uk_dvla_d4s" DROP CONSTRAINT IF EXISTS "uk_dvla_d4s_diabetes_status_check";
ALTER TABLE "uk_dvla_d4s" DROP COLUMN "diabetes_status";

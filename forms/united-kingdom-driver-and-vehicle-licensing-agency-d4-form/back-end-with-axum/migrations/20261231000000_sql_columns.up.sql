-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "uk_dvla_d4s" ADD COLUMN "diabetes_status" varchar DEFAULT '' NOT NULL;
ALTER TABLE "uk_dvla_d4s" ADD CONSTRAINT "uk_dvla_d4s_diabetes_status_check" CHECK (diabetes_status IN ('none-or-diet', 'other-medication', 'insulin-or-hypo-risk', 'standard-not-met', '')) NOT VALID;
ALTER TABLE "uk_dvla_d4s" ADD CONSTRAINT "uk_dvla_d4s_diabetes_status_length" CHECK (char_length("diabetes_status") <= 30) NOT VALID;

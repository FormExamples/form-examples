-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "assessments" ADD COLUMN "rcri_high_risk_surgery" varchar DEFAULT '' NOT NULL;
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_rcri_high_risk_surgery_check" CHECK (rcri_high_risk_surgery IN ('yes', 'no', '')) NOT VALID;
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_rcri_high_risk_surgery_length" CHECK (char_length("rcri_high_risk_surgery") <= 5) NOT VALID;

-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "assessments" ADD COLUMN "clinical_frailty_scale" varchar DEFAULT '' NOT NULL;
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_clinical_frailty_scale_check" CHECK (clinical_frailty_scale IN ('1', '2', '3', '4', '5', '6', '7', '8', '9', '')) NOT VALID;
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_clinical_frailty_scale_length" CHECK (char_length("clinical_frailty_scale") <= 1) NOT VALID;

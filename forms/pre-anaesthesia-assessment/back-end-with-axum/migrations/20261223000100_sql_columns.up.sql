-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "pre_anaesthesia_assessments" ADD COLUMN "previous_anaesthetic_issues" varchar DEFAULT '' NOT NULL;
ALTER TABLE "pre_anaesthesia_assessments" ADD COLUMN "previous_anaesthetic_issues_details" text DEFAULT '' NOT NULL;
ALTER TABLE "pre_anaesthesia_assessments" ADD COLUMN "family_history_anaesthetic_complications" varchar DEFAULT '' NOT NULL;
ALTER TABLE "pre_anaesthesia_assessments" ADD COLUMN "family_history_anaesthetic_complications_details" text DEFAULT '' NOT NULL;
ALTER TABLE "pre_anaesthesia_assessments" ADD CONSTRAINT "pre_anaesthesia_assessments_previous_anaesthetic_issues_check" CHECK (previous_anaesthetic_issues IN ('yes', 'no', '')) NOT VALID;
ALTER TABLE "pre_anaesthesia_assessments" ADD CONSTRAINT "pre_anaesthesia_assessments_family_history_anaesthetic_60f5e8c3" CHECK (family_history_anaesthetic_complications IN ('yes', 'no', '')) NOT VALID;
ALTER TABLE "pre_anaesthesia_assessments" ADD CONSTRAINT "pre_anaesthesia_assessments_previous_anaesthetic_issues_length" CHECK (char_length("previous_anaesthetic_issues") <= 5) NOT VALID;
ALTER TABLE "pre_anaesthesia_assessments" ADD CONSTRAINT "pre_anaesthesia_assessments_family_history_anaesthetic_51a928c5" CHECK (char_length("family_history_anaesthetic_complications") <= 5) NOT VALID;

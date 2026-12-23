-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "pre_anaesthesia_assessments" DROP CONSTRAINT IF EXISTS "pre_anaesthesia_assessments_family_history_anaesthetic_51a928c5";
ALTER TABLE "pre_anaesthesia_assessments" DROP CONSTRAINT IF EXISTS "pre_anaesthesia_assessments_previous_anaesthetic_issues_length";
ALTER TABLE "pre_anaesthesia_assessments" DROP CONSTRAINT IF EXISTS "pre_anaesthesia_assessments_family_history_anaesthetic_60f5e8c3";
ALTER TABLE "pre_anaesthesia_assessments" DROP CONSTRAINT IF EXISTS "pre_anaesthesia_assessments_previous_anaesthetic_issues_check";
ALTER TABLE "pre_anaesthesia_assessments" DROP COLUMN "family_history_anaesthetic_complications_details";
ALTER TABLE "pre_anaesthesia_assessments" DROP COLUMN "family_history_anaesthetic_complications";
ALTER TABLE "pre_anaesthesia_assessments" DROP COLUMN "previous_anaesthetic_issues_details";
ALTER TABLE "pre_anaesthesia_assessments" DROP COLUMN "previous_anaesthetic_issues";

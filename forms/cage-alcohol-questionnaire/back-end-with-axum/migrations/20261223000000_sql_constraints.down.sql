ALTER TABLE "cage_alcohol_questionnaire_grades" DROP CONSTRAINT IF EXISTS "cage_alcohol_questionnaire_grades_interpretation_check";
ALTER TABLE "cage_alcohol_questionnaire_grades" ADD CONSTRAINT "cage_alcohol_questionnaire_grades_interpretation_check" CHECK (interpretation IN ('negative', 'positive', '')) NOT VALID;

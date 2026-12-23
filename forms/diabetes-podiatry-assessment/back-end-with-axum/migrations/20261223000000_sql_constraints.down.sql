ALTER TABLE "diabetes_podiatry_assessment_grades" DROP CONSTRAINT IF EXISTS "diabetes_podiatry_assessment_grades_referral_length";
ALTER TABLE "diabetes_podiatry_assessment_grades" ADD CONSTRAINT "diabetes_podiatry_assessment_grades_referral_length" CHECK (char_length(referral) <= 25) NOT VALID;

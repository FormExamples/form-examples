ALTER TABLE "pre_operative_assessment_by_clinician_grade_rules" DROP CONSTRAINT IF EXISTS "pre_operative_assessment_by_clinician_grade_rules_grade_length";
ALTER TABLE "pre_operative_assessment_by_clinician_grade_rules" ADD CONSTRAINT "pre_operative_assessment_by_clinician_grade_rules_grade_length" CHECK (char_length(grade) <= 5) NOT VALID;

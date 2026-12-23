ALTER TABLE "cataract_diagnostic_evaluation_grade_flags" DROP CONSTRAINT IF EXISTS "cataract_diagnostic_evaluation_grade_flags_category_length";
ALTER TABLE "cataract_diagnostic_evaluation_grade_flags" ADD CONSTRAINT "cataract_diagnostic_evaluation_grade_flags_category_length" CHECK (char_length(category) <= 40) NOT VALID;

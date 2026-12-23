ALTER TABLE "grading_fired_rules" DROP CONSTRAINT IF EXISTS "grading_fired_rules_category_length";
ALTER TABLE "grading_fired_rules" ADD CONSTRAINT "grading_fired_rules_category_length" CHECK (char_length(category) <= 100) NOT VALID;

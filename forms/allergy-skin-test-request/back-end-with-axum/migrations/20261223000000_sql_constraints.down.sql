ALTER TABLE "allergy_skin_test_request_grade_rules" DROP CONSTRAINT IF EXISTS "allergy_skin_test_request_grade_rules_rule_id_length";
ALTER TABLE "allergy_skin_test_request_grade_rules" ADD CONSTRAINT "allergy_skin_test_request_grade_rules_rule_id_length" CHECK (char_length(rule_id) <= 40) NOT VALID;

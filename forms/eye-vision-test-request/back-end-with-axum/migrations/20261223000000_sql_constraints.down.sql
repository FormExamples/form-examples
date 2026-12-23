ALTER TABLE "eye_vision_test_request_grade_rules" DROP CONSTRAINT IF EXISTS "eye_vision_test_request_grade_rules_rule_id_length";
ALTER TABLE "eye_vision_test_request_grade_rules" ADD CONSTRAINT "eye_vision_test_request_grade_rules_rule_id_length" CHECK (char_length(rule_id) <= 40) NOT VALID;

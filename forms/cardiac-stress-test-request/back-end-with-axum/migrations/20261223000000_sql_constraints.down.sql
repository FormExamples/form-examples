ALTER TABLE "cardiac_stress_test_request_grade_rules" DROP CONSTRAINT IF EXISTS "cardiac_stress_test_request_grade_rules_rule_id_length";
ALTER TABLE "cardiac_stress_test_request_grade_rules" ADD CONSTRAINT "cardiac_stress_test_request_grade_rules_rule_id_length" CHECK (char_length(rule_id) <= 40) NOT VALID;

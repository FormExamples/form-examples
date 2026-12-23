ALTER TABLE "nuclear_medicine_test_request_grade_rules" DROP CONSTRAINT IF EXISTS "nuclear_medicine_test_request_grade_rules_rule_id_length";
ALTER TABLE "nuclear_medicine_test_request_grade_rules" ADD CONSTRAINT "nuclear_medicine_test_request_grade_rules_rule_id_length" CHECK (char_length(rule_id) <= 40) NOT VALID;

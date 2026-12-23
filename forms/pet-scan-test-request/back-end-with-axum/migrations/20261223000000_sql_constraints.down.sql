ALTER TABLE "pet_scan_test_request_grade_rules" DROP CONSTRAINT IF EXISTS "pet_scan_test_request_grade_rules_rule_id_length";
ALTER TABLE "pet_scan_test_request_grade_rules" ADD CONSTRAINT "pet_scan_test_request_grade_rules_rule_id_length" CHECK (char_length(rule_id) <= 40) NOT VALID;

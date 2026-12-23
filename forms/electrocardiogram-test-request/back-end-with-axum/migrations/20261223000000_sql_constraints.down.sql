ALTER TABLE "electrocardiogram_test_request_grade_rules" DROP CONSTRAINT IF EXISTS "electrocardiogram_test_request_grade_rules_rule_id_length";
ALTER TABLE "electrocardiogram_test_request_grade_rules" ADD CONSTRAINT "electrocardiogram_test_request_grade_rules_rule_id_length" CHECK (char_length(rule_id) <= 40) NOT VALID;

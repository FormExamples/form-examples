ALTER TABLE "cystoscopy_test_request_grade_rules" DROP CONSTRAINT IF EXISTS "cystoscopy_test_request_grade_rules_rule_id_length";
ALTER TABLE "cystoscopy_test_request_grade_rules" ADD CONSTRAINT "cystoscopy_test_request_grade_rules_rule_id_length" CHECK (char_length(rule_id) <= 40) NOT VALID;

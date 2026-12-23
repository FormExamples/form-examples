ALTER TABLE "nerve_conduction_study_test_request_grade_rules" DROP CONSTRAINT IF EXISTS "nerve_conduction_study_test_request_grade_rules_rule_id_length";
ALTER TABLE "nerve_conduction_study_test_request_grade_rules" ADD CONSTRAINT "nerve_conduction_study_test_request_grade_rules_rule_id_length" CHECK (char_length(rule_id) <= 40) NOT VALID;

ALTER TABLE "hearing_test_request_grade_rules" DROP CONSTRAINT IF EXISTS "hearing_test_request_grade_rules_rule_id_length";
ALTER TABLE "hearing_test_request_grades" DROP CONSTRAINT IF EXISTS "hearing_test_request_grades_target_timeframe_length";
ALTER TABLE "hearing_test_request_grades" ADD CONSTRAINT "hearing_test_request_grades_target_timeframe_length" CHECK (char_length(target_timeframe) <= 50) NOT VALID;
ALTER TABLE "hearing_test_request_grade_rules" ADD CONSTRAINT "hearing_test_request_grade_rules_rule_id_length" CHECK (char_length(rule_id) <= 40) NOT VALID;

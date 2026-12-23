ALTER TABLE "pregnancy_ultrasound_test_request_grade_rules" DROP CONSTRAINT IF EXISTS "pregnancy_ultrasound_test_request_grade_rules_rule_id_length";
ALTER TABLE "pregnancy_ultrasound_test_request_grades" DROP CONSTRAINT IF EXISTS "pregnancy_ultrasound_test_request_grades_appropriatene_3862a45d";
ALTER TABLE "pregnancy_ultrasound_test_request_grades" ADD CONSTRAINT "pregnancy_ultrasound_test_request_grades_appropriatene_3862a45d" CHECK (char_length(appropriateness_band) <= 20) NOT VALID;
ALTER TABLE "pregnancy_ultrasound_test_request_grade_rules" ADD CONSTRAINT "pregnancy_ultrasound_test_request_grade_rules_rule_id_length" CHECK (char_length(rule_id) <= 40) NOT VALID;

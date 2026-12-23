ALTER TABLE "dexa_bone_density_test_request_grade_rules" DROP CONSTRAINT IF EXISTS "dexa_bone_density_test_request_grade_rules_rule_id_length";
ALTER TABLE "dexa_bone_density_test_request_grade_rules" ADD CONSTRAINT "dexa_bone_density_test_request_grade_rules_rule_id_length" CHECK (char_length(rule_id) <= 40) NOT VALID;

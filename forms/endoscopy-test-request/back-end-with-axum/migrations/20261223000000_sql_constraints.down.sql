ALTER TABLE "endoscopy_test_request_grade_rules" DROP CONSTRAINT IF EXISTS "endoscopy_test_request_grade_rules_rule_id_length";
ALTER TABLE "endoscopy_test_request_grades" DROP CONSTRAINT IF EXISTS "endoscopy_test_request_grades_comorbidity_points_check";
ALTER TABLE "endoscopy_test_request_grades" DROP CONSTRAINT IF EXISTS "endoscopy_test_request_grades_bleeding_points_check";
ALTER TABLE "endoscopy_test_request_grades" RENAME COLUMN "comorbidity_points" TO "rockall_score";
ALTER TABLE "endoscopy_test_request_grades" RENAME COLUMN "bleeding_points" TO "glasgow_blatchford_score";
ALTER TABLE "endoscopy_test_request_grades" ADD CONSTRAINT "endoscopy_test_request_grades_glasgow_blatchford_score_check" CHECK (glasgow_blatchford_score IS NULL OR glasgow_blatchford_score BETWEEN 0 AND 23) NOT VALID;
ALTER TABLE "endoscopy_test_request_grades" ADD CONSTRAINT "endoscopy_test_request_grades_rockall_score_check" CHECK (rockall_score IS NULL OR rockall_score BETWEEN 0 AND 11) NOT VALID;
ALTER TABLE "endoscopy_test_request_grade_rules" ADD CONSTRAINT "endoscopy_test_request_grade_rules_rule_id_length" CHECK (char_length(rule_id) <= 40) NOT VALID;

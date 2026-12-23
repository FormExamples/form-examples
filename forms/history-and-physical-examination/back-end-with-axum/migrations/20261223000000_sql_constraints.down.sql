ALTER TABLE "history_and_physical_examination_grade_rules" DROP CONSTRAINT IF EXISTS "history_and_physical_examination_grade_rules_rule_id_length";
ALTER TABLE "history_and_physical_examination_grade_rules" ADD CONSTRAINT "history_and_physical_examination_grade_rules_rule_id_length" CHECK (char_length(rule_id) <= 40) NOT VALID;

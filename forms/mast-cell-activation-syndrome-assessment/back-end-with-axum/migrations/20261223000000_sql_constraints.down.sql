-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grading_fired_rules" DROP CONSTRAINT IF EXISTS "grading_fired_rules_rule_id_length";
ALTER TABLE "grades" ALTER COLUMN "total_symptom_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "total_symptom_score" SET DEFAULT 0;
ALTER TABLE "grading_fired_rules" ADD CONSTRAINT "grading_fired_rules_rule_id_length" CHECK (char_length(rule_id) <= 20) NOT VALID;

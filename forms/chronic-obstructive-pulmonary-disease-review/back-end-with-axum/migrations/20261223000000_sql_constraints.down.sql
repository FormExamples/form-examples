-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "chronic_obstructive_pulmonary_disease_review_grade_rules" DROP CONSTRAINT IF EXISTS "chronic_obstructive_pulmonary_disease_review_grade_rul_fd7ab3bf";
ALTER TABLE "chronic_obstructive_pulmonary_disease_review_grades" ALTER COLUMN "abe_group" SET NOT NULL;
ALTER TABLE "chronic_obstructive_pulmonary_disease_review_grades" ALTER COLUMN "abe_group" SET DEFAULT '';
ALTER TABLE "chronic_obstructive_pulmonary_disease_review_grade_rules" ADD CONSTRAINT "chronic_obstructive_pulmonary_disease_review_grade_rul_fd7ab3bf" CHECK (char_length(rule_id) <= 40) NOT VALID;

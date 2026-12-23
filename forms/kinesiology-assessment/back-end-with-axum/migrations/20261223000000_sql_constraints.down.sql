-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grading_additional_flags" DROP CONSTRAINT IF EXISTS "grading_additional_flags_flag_id_length";
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_risk_category_check";
UPDATE "grades" SET "risk_category" = 'increased_injury_risk' WHERE "risk_category" = 'at-risk';
UPDATE "grades" SET "risk_category" = 'moderate_risk' WHERE "risk_category" = 'moderate-risk';
UPDATE "grades" SET "risk_category" = 'low_risk' WHERE "risk_category" = 'low-risk';
ALTER TABLE "grades" ALTER COLUMN "total_fms_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "total_fms_score" SET DEFAULT 0;
ALTER TABLE "grades" ADD CONSTRAINT "grades_risk_category_check" CHECK (risk_category IN ('increased_injury_risk', 'moderate_risk', 'low_risk', '')) NOT VALID;
ALTER TABLE "grading_additional_flags" ADD CONSTRAINT "grading_additional_flags_flag_id_length" CHECK (char_length(flag_id) <= 30) NOT VALID;

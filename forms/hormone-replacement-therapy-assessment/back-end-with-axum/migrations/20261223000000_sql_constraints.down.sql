-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_hrt_eligibility_length";
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_hrt_eligibility_check";
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_overall_severity_check";
UPDATE "grades" SET "overall_severity" = 'none' WHERE "overall_severity" = 'No/Minimal';
UPDATE "grades" SET "overall_severity" = 'mild' WHERE "overall_severity" = 'Mild';
UPDATE "grades" SET "overall_severity" = 'moderate' WHERE "overall_severity" = 'Moderate';
UPDATE "grades" SET "overall_severity" = 'severe' WHERE "overall_severity" = 'Severe';
UPDATE "grades" SET "hrt_eligibility" = 'contraindicated' WHERE "hrt_eligibility" = 'Contraindicated';
ALTER TABLE "grades" ALTER COLUMN "overall_severity" SET DEFAULT 'none';
ALTER TABLE "grades" ALTER COLUMN "urogenital_subscale_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "urogenital_subscale_score" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "psychological_subscale_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "psychological_subscale_score" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "somatic_subscale_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "somatic_subscale_score" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "mrs_total_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "mrs_total_score" SET DEFAULT 0;
ALTER TABLE "grades" ADD CONSTRAINT "grades_overall_severity_check" CHECK (overall_severity IN ('none', 'mild', 'moderate', 'severe')) NOT VALID;
ALTER TABLE "grades" ADD CONSTRAINT "grades_hrt_eligibility_check" CHECK (hrt_eligibility IN ('eligible', 'eligible-with-caution', 'contraindicated', '')) NOT VALID;
ALTER TABLE "grades" ADD CONSTRAINT "grades_hrt_eligibility_length" CHECK (char_length(hrt_eligibility) <= 20) NOT VALID;

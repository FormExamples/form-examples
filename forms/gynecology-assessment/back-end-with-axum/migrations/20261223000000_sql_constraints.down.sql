-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_severity_level_check";
ALTER TABLE "grades" ALTER COLUMN "urogenital_symptom_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "urogenital_symptom_score" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "pelvic_symptom_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "pelvic_symptom_score" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "menstrual_domain_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "menstrual_domain_score" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "total_symptom_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "total_symptom_score" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "severity_level" SET DEFAULT 'mild';
ALTER TABLE "grades" ADD CONSTRAINT "grades_severity_level_check" CHECK (severity_level IN ('mild', 'moderate', 'severe')) NOT VALID;

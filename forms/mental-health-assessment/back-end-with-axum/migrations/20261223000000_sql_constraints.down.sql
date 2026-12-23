-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_phq9_severity_check";
UPDATE "grades" SET "phq9_severity" = 'moderately_severe' WHERE "phq9_severity" = 'moderately-severe';
ALTER TABLE "grades" ALTER COLUMN "gad7_total_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "gad7_total_score" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "phq9_total_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "phq9_total_score" SET DEFAULT 0;
ALTER TABLE "grades" ADD CONSTRAINT "grades_phq9_severity_check" CHECK (phq9_severity IN ('minimal', 'mild', 'moderate', 'moderately_severe', 'severe', '')) NOT VALID;

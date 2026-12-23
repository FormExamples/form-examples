ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_stress_severity_check";
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_anxiety_severity_check";
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_depression_severity_check";
UPDATE "grades" SET "depression_severity" = 'extremely_severe' WHERE "depression_severity" = 'extremely-severe';
UPDATE "grades" SET "anxiety_severity" = 'extremely_severe' WHERE "anxiety_severity" = 'extremely-severe';
UPDATE "grades" SET "stress_severity" = 'extremely_severe' WHERE "stress_severity" = 'extremely-severe';
ALTER TABLE "grades" ADD CONSTRAINT "grades_depression_severity_check" CHECK (depression_severity IN ('normal', 'mild', 'moderate', 'severe', 'extremely_severe', '')) NOT VALID;
ALTER TABLE "grades" ADD CONSTRAINT "grades_anxiety_severity_check" CHECK (anxiety_severity IN ('normal', 'mild', 'moderate', 'severe', 'extremely_severe', '')) NOT VALID;
ALTER TABLE "grades" ADD CONSTRAINT "grades_stress_severity_check" CHECK (stress_severity IN ('normal', 'mild', 'moderate', 'severe', 'extremely_severe', '')) NOT VALID;

ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_severity_level_check";
ALTER TABLE "grades" ALTER COLUMN "severity_level" SET DEFAULT 'mild';
ALTER TABLE "grades" ADD CONSTRAINT "grades_severity_level_check" CHECK (severity_level IN ('mild', 'moderate', 'severe')) NOT VALID;

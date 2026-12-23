ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_completeness_level_check";
ALTER TABLE "grades" ADD CONSTRAINT "grades_completeness_level_check" CHECK (completeness_level IN ('complete', 'partial', 'incomplete')) NOT VALID;

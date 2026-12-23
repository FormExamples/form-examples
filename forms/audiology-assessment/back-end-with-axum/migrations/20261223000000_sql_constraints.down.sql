ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_overall_hearing_grade_check";
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_left_hearing_grade_check";
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_right_hearing_grade_check";
ALTER TABLE "grades" ALTER COLUMN "overall_hearing_grade" SET DEFAULT 'normal';
ALTER TABLE "grades" ALTER COLUMN "left_hearing_grade" SET DEFAULT 'normal';
ALTER TABLE "grades" ALTER COLUMN "right_hearing_grade" SET DEFAULT 'normal';
ALTER TABLE "grades" ADD CONSTRAINT "grades_right_hearing_grade_check" CHECK (right_hearing_grade IN ('normal', 'mild', 'moderate', 'moderately_severe', 'severe', 'profound')) NOT VALID;
ALTER TABLE "grades" ADD CONSTRAINT "grades_left_hearing_grade_check" CHECK (left_hearing_grade IN ('normal', 'mild', 'moderate', 'moderately_severe', 'severe', 'profound')) NOT VALID;
ALTER TABLE "grades" ADD CONSTRAINT "grades_overall_hearing_grade_check" CHECK (overall_hearing_grade IN ('normal', 'mild', 'moderate', 'moderately_severe', 'severe', 'profound')) NOT VALID;

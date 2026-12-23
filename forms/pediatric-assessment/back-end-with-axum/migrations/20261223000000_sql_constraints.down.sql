ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_overall_outcome_length";
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_overall_outcome_check";
UPDATE "grades" SET "overall_outcome" = 'pass' WHERE "overall_outcome" = 'normal';
UPDATE "grades" SET "overall_outcome" = 'concern' WHERE "overall_outcome" = 'developmental-concern';
UPDATE "grades" SET "overall_outcome" = 'refer' WHERE "overall_outcome" = 'developmental-delay';
ALTER TABLE "grades" ALTER COLUMN "overall_outcome" SET DEFAULT 'pass';
ALTER TABLE "grades" ADD CONSTRAINT "grades_overall_outcome_check" CHECK (overall_outcome IN ('pass', 'concern', 'refer')) NOT VALID;
ALTER TABLE "grades" ADD CONSTRAINT "grades_overall_outcome_length" CHECK (char_length(overall_outcome) <= 10) NOT VALID;

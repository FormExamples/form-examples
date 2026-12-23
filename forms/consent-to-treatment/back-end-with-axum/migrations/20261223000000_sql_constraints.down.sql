ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_completeness_status_check";
UPDATE "grades" SET "completeness_status" = 'complete' WHERE "completeness_status" = 'Complete';
UPDATE "grades" SET "completeness_status" = 'incomplete' WHERE "completeness_status" = 'Incomplete';
ALTER TABLE "grades" ALTER COLUMN "completeness_status" SET DEFAULT 'incomplete';
ALTER TABLE "grades" ADD CONSTRAINT "grades_completeness_status_check" CHECK (completeness_status IN ('complete', 'incomplete')) NOT VALID;

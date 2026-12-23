ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_screening_result_check";
UPDATE "grades" SET "screening_result" = 'highly_consistent' WHERE "screening_result" = 'highly-consistent';
UPDATE "grades" SET "screening_result" = 'incomplete' WHERE "screening_result" = '';
ALTER TABLE "grades" ALTER COLUMN "screening_result" SET DEFAULT 'unlikely';
ALTER TABLE "grades" ADD CONSTRAINT "grades_screening_result_check" CHECK (screening_result IN ('highly_consistent', 'unlikely', 'incomplete')) NOT VALID;

ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_validity_level_check";
UPDATE "grades" SET "validity_level" = 'incomplete' WHERE "validity_level" = 'draft';
ALTER TABLE "grades" ALTER COLUMN "validity_level" SET DEFAULT 'incomplete';
ALTER TABLE "grades" ADD CONSTRAINT "grades_validity_level_check" CHECK (validity_level IN ('valid', 'invalid', 'incomplete')) NOT VALID;

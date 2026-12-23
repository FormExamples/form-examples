ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_eligibility_status_check";
UPDATE "grades" SET "eligibility_status" = 'eligible' WHERE "eligibility_status" = 'Eligible';
UPDATE "grades" SET "eligibility_status" = 'conditional' WHERE "eligibility_status" = 'Conditional';
UPDATE "grades" SET "eligibility_status" = 'ineligible' WHERE "eligibility_status" = 'Ineligible';
ALTER TABLE "grades" ADD CONSTRAINT "grades_eligibility_status_check" CHECK (eligibility_status IN ('eligible', 'conditional', 'ineligible', '')) NOT VALID;

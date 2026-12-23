-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_risk_level_check";
UPDATE "grades" SET "risk_level" = 'low' WHERE "risk_level" = 'Low';
UPDATE "grades" SET "risk_level" = 'moderate' WHERE "risk_level" = 'Moderate';
UPDATE "grades" SET "risk_level" = 'high' WHERE "risk_level" = 'High';
ALTER TABLE "grades" ALTER COLUMN "total_risk_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "total_risk_score" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "risk_level" SET DEFAULT 'low';
ALTER TABLE "grades" ADD CONSTRAINT "grades_risk_level_check" CHECK (risk_level IN ('low', 'moderate', 'high')) NOT VALID;

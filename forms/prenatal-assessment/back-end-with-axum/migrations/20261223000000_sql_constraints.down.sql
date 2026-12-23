-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_risk_level_check";
ALTER TABLE "grades" ALTER COLUMN "risk_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "risk_score" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "risk_level" SET DEFAULT 'low';
ALTER TABLE "grades" ADD CONSTRAINT "grades_risk_level_check" CHECK (risk_level IN ('low', 'moderate', 'high')) NOT VALID;

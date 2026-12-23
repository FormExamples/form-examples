ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_risk_category_check";
ALTER TABLE "grades" ALTER COLUMN "risk_category" SET DEFAULT 'low';
ALTER TABLE "grades" ADD CONSTRAINT "grades_risk_category_check" CHECK (risk_category IN ('low', 'moderate', 'high', 'veryHigh')) NOT VALID;

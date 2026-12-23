ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_risk_level_check";
ALTER TABLE "grades" ALTER COLUMN "risk_level" SET DEFAULT 'low';
ALTER TABLE "grades" ADD CONSTRAINT "grades_risk_level_check" CHECK (risk_level IN ('low', 'medium', 'high')) NOT VALID;

-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_risk_level_check";
ALTER TABLE "grades" ALTER COLUMN "reba_score" SET NOT NULL;
ALTER TABLE "grades" ADD CONSTRAINT "grades_risk_level_check" CHECK (risk_level IN ( 'Negligible risk', 'Low risk', 'Medium risk', 'High risk', 'Very high risk' )) NOT VALID;

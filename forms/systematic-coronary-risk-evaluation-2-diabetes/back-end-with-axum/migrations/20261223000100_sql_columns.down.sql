-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_ten_year_risk_percent_check";
ALTER TABLE "grades" DROP COLUMN "ten_year_risk_percent";

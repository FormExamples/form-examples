-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "grades" ADD COLUMN "ten_year_risk_percent" double precision;
ALTER TABLE "grades" ADD CONSTRAINT "grades_ten_year_risk_percent_check" CHECK (ten_year_risk_percent >= 0 AND ten_year_risk_percent <= 100) NOT VALID;

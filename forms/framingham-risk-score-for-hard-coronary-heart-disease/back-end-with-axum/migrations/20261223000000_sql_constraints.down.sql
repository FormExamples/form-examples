-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_risk_category_check";
ALTER TABLE "grades" ALTER COLUMN "risk_category" SET DEFAULT 'low';
ALTER TABLE "grades" ALTER COLUMN "ten_year_risk_percent" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "ten_year_risk_percent" SET DEFAULT 0;
ALTER TABLE "grades" ADD CONSTRAINT "grades_risk_category_check" CHECK (risk_category IN ('low', 'intermediate', 'high')) NOT VALID;

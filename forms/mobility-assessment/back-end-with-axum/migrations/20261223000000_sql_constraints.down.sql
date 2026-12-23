-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" ALTER COLUMN "total_tinetti_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "total_tinetti_score" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "gait_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "gait_score" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "balance_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "balance_score" SET DEFAULT 0;

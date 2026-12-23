-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" ALTER COLUMN "overall_highest_ukmec_category" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "overall_highest_ukmec_category" SET DEFAULT 1;

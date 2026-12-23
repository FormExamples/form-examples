-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" ALTER COLUMN "abnormality_score" SET NOT NULL;

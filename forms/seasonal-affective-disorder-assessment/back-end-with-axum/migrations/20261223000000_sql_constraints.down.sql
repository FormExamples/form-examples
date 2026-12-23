-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" ALTER COLUMN "phq9_total" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "phq9_total" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "gss_total" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "gss_total" SET DEFAULT 0;

-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "bhutani_bilirubin_nomogram_grades" ALTER COLUMN "percentile_band" SET NOT NULL;
ALTER TABLE "bhutani_bilirubin_nomogram_grades" ALTER COLUMN "percentile_band" SET DEFAULT '';
ALTER TABLE "bhutani_bilirubin_nomogram_grades" ALTER COLUMN "risk_zone" SET NOT NULL;
ALTER TABLE "bhutani_bilirubin_nomogram_grades" ALTER COLUMN "risk_zone" SET DEFAULT '';

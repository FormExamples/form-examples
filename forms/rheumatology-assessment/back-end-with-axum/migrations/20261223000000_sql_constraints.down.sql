-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" ALTER COLUMN "disease_activity_level" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "disease_activity_level" SET DEFAULT '';

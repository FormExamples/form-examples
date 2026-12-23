-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_handicap_level_check";
ALTER TABLE "grades" ALTER COLUMN "hhies_total_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "hhies_total_score" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "handicap_level" SET DEFAULT 'no-handicap';
ALTER TABLE "grades" ADD CONSTRAINT "grades_handicap_level_check" CHECK (handicap_level IN ('no-handicap', 'mild-moderate', 'significant')) NOT VALID;

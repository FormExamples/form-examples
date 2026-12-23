-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_cfs_category_length";
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_cfs_category_check";
UPDATE "grades" SET "cfs_category" = 'well' WHERE "cfs_category" = 'fit';
UPDATE "grades" SET "cfs_category" = 'vulnerable' WHERE "cfs_category" = 'living-with-very-mild-frailty';
UPDATE "grades" SET "cfs_category" = 'mildly-frail' WHERE "cfs_category" = 'living-with-mild-frailty';
UPDATE "grades" SET "cfs_category" = 'moderately-frail' WHERE "cfs_category" = 'living-with-moderate-frailty';
UPDATE "grades" SET "cfs_category" = 'severely-frail' WHERE "cfs_category" = 'living-with-severe-frailty';
UPDATE "grades" SET "cfs_category" = 'very-severely-frail' WHERE "cfs_category" = 'living-with-very-severe-frailty';
ALTER TABLE "grades" ALTER COLUMN "cfs_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "cfs_score" SET DEFAULT 1;
ALTER TABLE "grades" ADD CONSTRAINT "grades_cfs_category_check" CHECK (cfs_category IN ('very-fit', 'well', 'managing-well', 'vulnerable', 'mildly-frail', 'moderately-frail', 'severely-frail', 'very-severely-frail', 'terminally-ill', '')) NOT VALID;
ALTER TABLE "grades" ADD CONSTRAINT "grades_cfs_category_length" CHECK (char_length(cfs_category) <= 30) NOT VALID;

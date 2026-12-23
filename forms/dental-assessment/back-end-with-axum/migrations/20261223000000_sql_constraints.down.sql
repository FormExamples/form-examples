-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_severity_level_check";
UPDATE "grades" SET "severity_level" = 'very_low' WHERE "severity_level" = 'very-low';
UPDATE "grades" SET "severity_level" = 'very_high' WHERE "severity_level" = 'very-high';
ALTER TABLE "grades" ALTER COLUMN "severity_level" SET DEFAULT 'very_low';
ALTER TABLE "grades" ALTER COLUMN "filled_count" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "filled_count" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "missing_count" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "missing_count" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "decayed_count" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "decayed_count" SET DEFAULT 0;
ALTER TABLE "grades" ALTER COLUMN "dmft_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "dmft_score" SET DEFAULT 0;
ALTER TABLE "grades" ADD CONSTRAINT "grades_severity_level_check" CHECK (severity_level IN ('very_low', 'low', 'moderate', 'high', 'very_high')) NOT VALID;

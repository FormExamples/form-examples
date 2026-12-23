-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_nihss_severity_length";
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_nihss_severity_check";
UPDATE "grades" SET "nihss_severity" = 'no_stroke_symptoms' WHERE "nihss_severity" = 'No stroke symptoms';
UPDATE "grades" SET "nihss_severity" = 'minor' WHERE "nihss_severity" = 'Minor stroke';
UPDATE "grades" SET "nihss_severity" = 'moderate' WHERE "nihss_severity" = 'Moderate stroke';
UPDATE "grades" SET "nihss_severity" = 'moderate_to_severe' WHERE "nihss_severity" = 'Moderate to severe stroke';
UPDATE "grades" SET "nihss_severity" = 'severe' WHERE "nihss_severity" = 'Severe stroke';
ALTER TABLE "grades" ALTER COLUMN "nihss_total_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "nihss_total_score" SET DEFAULT 0;
ALTER TABLE "grades" ADD CONSTRAINT "grades_nihss_severity_check" CHECK (nihss_severity IN ('no_stroke_symptoms', 'minor', 'moderate', 'moderate_to_severe', 'severe', '')) NOT VALID;
ALTER TABLE "grades" ADD CONSTRAINT "grades_nihss_severity_length" CHECK (char_length(nihss_severity) <= 20) NOT VALID;

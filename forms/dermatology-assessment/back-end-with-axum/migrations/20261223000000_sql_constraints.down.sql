-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_impact_level_check";
ALTER TABLE "grades" ALTER COLUMN "impact_level" SET DEFAULT 'no_effect';
ALTER TABLE "grades" ALTER COLUMN "dlqi_score" SET NOT NULL;
ALTER TABLE "grades" ALTER COLUMN "dlqi_score" SET DEFAULT 0;
ALTER TABLE "grades" ADD CONSTRAINT "grades_impact_level_check" CHECK (impact_level IN ('no_effect', 'small', 'moderate', 'very_large', 'extremely_large')) NOT VALID;

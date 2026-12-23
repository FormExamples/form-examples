-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "estimated_glomerular_filtration_rate_calculator_grade_rules" DROP CONSTRAINT IF EXISTS "estimated_glomerular_filtration_rate_calculator_grade__26d18480";
ALTER TABLE "estimated_glomerular_filtration_rate_calculator_grade_rules" DROP CONSTRAINT IF EXISTS "estimated_glomerular_filtration_rate_calculator_grade__b79f7167";
ALTER TABLE "estimated_glomerular_filtration_rate_calculator_grade_rules" DROP CONSTRAINT IF EXISTS "estimated_glomerular_filtration_rate_calculator_grade__89b51c77";
ALTER TABLE "estimated_glomerular_filtration_rate_calculator_grades" ALTER COLUMN "g_stage" SET NOT NULL;
ALTER TABLE "estimated_glomerular_filtration_rate_calculator_grades" ALTER COLUMN "g_stage" SET DEFAULT '';
ALTER TABLE "estimated_glomerular_filtration_rate_calculator_grade_rules" ADD CONSTRAINT "estimated_glomerular_filtration_rate_calculator_grade__89b51c77" CHECK (instrument IN ('conversion', 'equation', 'banding', 'composite')) NOT VALID;
ALTER TABLE "estimated_glomerular_filtration_rate_calculator_grade_rules" ADD CONSTRAINT "estimated_glomerular_filtration_rate_calculator_grade__b79f7167" CHECK (band IN ('G1', 'G2', 'G3a', 'G3b', 'G4', 'G5', '')) NOT VALID;
ALTER TABLE "estimated_glomerular_filtration_rate_calculator_grade_rules" ADD CONSTRAINT "estimated_glomerular_filtration_rate_calculator_grade__26d18480" CHECK (char_length(band) <= 3) NOT VALID;

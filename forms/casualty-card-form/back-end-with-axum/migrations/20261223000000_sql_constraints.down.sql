-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "casualty_card_vital_signs" DROP CONSTRAINT IF EXISTS "casualty_card_vital_signs_consciousness_level_check";
ALTER TABLE "news2_results" ALTER COLUMN "total_score" SET NOT NULL;
ALTER TABLE "casualty_card_vital_signs" ADD CONSTRAINT "casualty_card_vital_signs_consciousness_level_check" CHECK (consciousness_level IN ('alert', 'verbal', 'pain', 'unresponsive', '')) NOT VALID;

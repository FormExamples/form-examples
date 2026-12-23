ALTER TABLE "four_a_test_for_delirium_grades" DROP CONSTRAINT IF EXISTS "four_a_test_for_delirium_grades_interpretation_check";
UPDATE "four_a_test_for_delirium_grades" SET "interpretation" = 'delirium-unlikely' WHERE "interpretation" = 'unlikely';
UPDATE "four_a_test_for_delirium_grades" SET "interpretation" = 'possible-cognitive-impairment' WHERE "interpretation" = 'possibleCognitiveImpairment';
UPDATE "four_a_test_for_delirium_grades" SET "interpretation" = 'possible-delirium' WHERE "interpretation" = 'possibleDelirium';
ALTER TABLE "four_a_test_for_delirium_grades" ADD CONSTRAINT "four_a_test_for_delirium_grades_interpretation_check" CHECK (interpretation IN ('delirium-unlikely', 'possible-cognitive-impairment', 'possible-delirium', '')) NOT VALID;

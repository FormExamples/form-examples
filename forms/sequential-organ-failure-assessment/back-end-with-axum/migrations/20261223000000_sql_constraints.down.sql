-- SET NOT NULL fails while a row holds a null: a result that was never worked
-- out cannot be invented. Fill or delete those rows first.
ALTER TABLE "sequential_organ_failure_assessment_grades" ALTER COLUMN "sepsis3" SET NOT NULL;
ALTER TABLE "sequential_organ_failure_assessment_grades" ALTER COLUMN "sepsis3" SET DEFAULT false;

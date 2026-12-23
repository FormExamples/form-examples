ALTER TABLE "knee_replacement_surgery_evaluations" DROP CONSTRAINT IF EXISTS "knee_replacement_surgery_evaluations_oks_standing_from_dc7845ca";
ALTER TABLE "knee_replacement_surgery_evaluations" RENAME COLUMN "oks_standing_from_chair" TO "oks_pain_sitting_or_lying";
ALTER TABLE "knee_replacement_surgery_evaluations" ADD CONSTRAINT "knee_replacement_surgery_evaluations_oks_pain_sitting__7bd3fd4e" CHECK (oks_pain_sitting_or_lying IS NULL OR oks_pain_sitting_or_lying BETWEEN 0 AND 4) NOT VALID;

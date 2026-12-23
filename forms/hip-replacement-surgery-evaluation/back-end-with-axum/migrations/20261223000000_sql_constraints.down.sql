ALTER TABLE "hip_replacement_surgery_evaluations" DROP CONSTRAINT IF EXISTS "hip_replacement_surgery_evaluations_ohs_sudden_pain_check";
ALTER TABLE "hip_replacement_surgery_evaluations" DROP CONSTRAINT IF EXISTS "hip_replacement_surgery_evaluations_ohs_standing_from__4cdcd9f2";
ALTER TABLE "hip_replacement_surgery_evaluations" RENAME COLUMN "ohs_sudden_pain" TO "ohs_giving_way";
ALTER TABLE "hip_replacement_surgery_evaluations" RENAME COLUMN "ohs_standing_from_chair" TO "ohs_kneeling";
ALTER TABLE "hip_replacement_surgery_evaluations" ADD CONSTRAINT "hip_replacement_surgery_evaluations_ohs_kneeling_check" CHECK (ohs_kneeling IS NULL OR ohs_kneeling BETWEEN 0 AND 4) NOT VALID;
ALTER TABLE "hip_replacement_surgery_evaluations" ADD CONSTRAINT "hip_replacement_surgery_evaluations_ohs_giving_way_check" CHECK (ohs_giving_way IS NULL OR ohs_giving_way BETWEEN 0 AND 4) NOT VALID;

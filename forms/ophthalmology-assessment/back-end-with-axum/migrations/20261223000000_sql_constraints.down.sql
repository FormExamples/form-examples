ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_visual_acuity_grade_check";
UPDATE "grades" SET "visual_acuity_grade" = 'mild-impairment' WHERE "visual_acuity_grade" = 'mild';
UPDATE "grades" SET "visual_acuity_grade" = 'moderate-impairment' WHERE "visual_acuity_grade" = 'moderate';
UPDATE "grades" SET "visual_acuity_grade" = 'severe-impairment' WHERE "visual_acuity_grade" = 'severe';
ALTER TABLE "grades" ADD CONSTRAINT "grades_visual_acuity_grade_check" CHECK (visual_acuity_grade IN ('normal', 'mild-impairment', 'moderate-impairment', 'severe-impairment', 'near-blindness', 'blindness', '')) NOT VALID;

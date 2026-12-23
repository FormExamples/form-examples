ALTER TABLE "partogram_grade_flags" DROP CONSTRAINT IF EXISTS "partogram_grade_flags_category_check";
ALTER TABLE "partogram_grades" DROP CONSTRAINT IF EXISTS "partogram_grades_progress_status_check";
UPDATE "partogram_grades" SET "progress_status" = 'alert-line-crossed' WHERE "progress_status" = 'alertLineCrossed';
UPDATE "partogram_grades" SET "progress_status" = 'action-line-crossed' WHERE "progress_status" = 'actionLineCrossed';
ALTER TABLE "partogram_grades" ADD CONSTRAINT "partogram_grades_progress_status_check" CHECK (progress_status IN ('normal', 'alert-line-crossed', 'action-line-crossed', '')) NOT VALID;
ALTER TABLE "partogram_grade_flags" ADD CONSTRAINT "partogram_grade_flags_category_check" CHECK (category IN ( 'action-line-crossed', 'alert-line-crossed', 'fetal-heart-abnormal', 'meconium', 'maternal-obs-abnormal', 'poor-progress', 'incomplete', 'other', '' )) NOT VALID;

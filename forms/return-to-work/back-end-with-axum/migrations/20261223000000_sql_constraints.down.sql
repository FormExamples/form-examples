ALTER TABLE "return_to_work_grade_flags" DROP CONSTRAINT IF EXISTS "return_to_work_grade_flags_flag_category_check";
ALTER TABLE "return_to_work_grades" DROP CONSTRAINT IF EXISTS "return_to_work_grades_restriction_priority_check";
ALTER TABLE "return_to_work_grades" DROP CONSTRAINT IF EXISTS "return_to_work_grades_fitness_statement_check";
UPDATE "return_to_work_grade_flags" SET "flag_category" = 'safety-critical-role' WHERE "flag_category" = 'Safety-critical role';
ALTER TABLE "return_to_work_grades" ALTER COLUMN "restriction_priority" SET DEFAULT 'routine';
ALTER TABLE "return_to_work_grades" ALTER COLUMN "fitness_statement" SET DEFAULT 'not-fit';
ALTER TABLE "return_to_work_grades" ADD CONSTRAINT "return_to_work_grades_fitness_statement_check" CHECK (fitness_statement IN ('fit', 'may-be-fit', 'not-fit')) NOT VALID;
ALTER TABLE "return_to_work_grades" ADD CONSTRAINT "return_to_work_grades_restriction_priority_check" CHECK (restriction_priority IN ('routine', 'standard', 'restricted', 'high-risk')) NOT VALID;
ALTER TABLE "return_to_work_grade_flags" ADD CONSTRAINT "return_to_work_grade_flags_flag_category_check" CHECK (flag_category IN ( 'safety-critical-role', 'dvla-notifiable', 'riddor-reportable', 'phased-return-incomplete', 'risk-assessment-required', 'long-term-absence', 'mental-health-no-followup', 'pregnancy-no-mat-b1', 'clinician-low-confidence', 'equality-act-adjustment', 'other', '')) NOT VALID;

ALTER TABLE "zarit_burden_interview_grade_flags" DROP CONSTRAINT IF EXISTS "zarit_burden_interview_grade_flags_category_check";
ALTER TABLE "zarit_burden_interview_grade_flags" ADD CONSTRAINT "zarit_burden_interview_grade_flags_category_check" CHECK (category IN ( 'severe-burden', 'carer-support-respite', 'carer-mental-health-screen', 'incomplete', 'other', '' )) NOT VALID;

ALTER TABLE "fluid_balance_chart_grade_flags" DROP CONSTRAINT IF EXISTS "fluid_balance_chart_grade_flags_category_check";
ALTER TABLE "fluid_balance_chart_grade_flags" ADD CONSTRAINT "fluid_balance_chart_grade_flags_category_check" CHECK (category IN ( 'fluid-overload', 'dehydration', 'oliguria', 'anuria', 'incomplete-recording', 'other', '' )) NOT VALID;

ALTER TABLE "grace_score_for_acute_coronary_syndrome_grade_rules" DROP CONSTRAINT IF EXISTS "grace_score_for_acute_coronary_syndrome_grade_rules_va_524560dd";
ALTER TABLE "grace_score_for_acute_coronary_syndrome_grade_rules" DROP CONSTRAINT IF EXISTS "grace_score_for_acute_coronary_syndrome_grade_rules_va_bdaa83d7";
UPDATE "grace_score_for_acute_coronary_syndrome_grade_rules" SET "variable" = 'systolic-bp' WHERE "variable" = 'systolic-blood-pressure';
UPDATE "grace_score_for_acute_coronary_syndrome_grade_rules" SET "variable" = 'cardiac-enzymes' WHERE "variable" = 'elevated-enzymes';
ALTER TABLE "grace_score_for_acute_coronary_syndrome_grade_rules" ADD CONSTRAINT "grace_score_for_acute_coronary_syndrome_grade_rules_va_bdaa83d7" CHECK (variable IN ('age', 'heart-rate', 'systolic-bp', 'creatinine', 'killip', 'cardiac-arrest', 'st-deviation', 'cardiac-enzymes', 'band')) NOT VALID;
ALTER TABLE "grace_score_for_acute_coronary_syndrome_grade_rules" ADD CONSTRAINT "grace_score_for_acute_coronary_syndrome_grade_rules_va_524560dd" CHECK (char_length(variable) <= 20) NOT VALID;

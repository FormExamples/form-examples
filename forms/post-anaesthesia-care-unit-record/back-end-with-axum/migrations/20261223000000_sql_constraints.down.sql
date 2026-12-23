ALTER TABLE "post_anaesthesia_care_unit_record_grade_rules" DROP CONSTRAINT IF EXISTS "post_anaesthesia_care_unit_record_grade_rules_parameter_check";
UPDATE "post_anaesthesia_care_unit_record_grade_rules" SET "parameter" = 'oxygen-saturation' WHERE "parameter" = 'oxygenSaturation';
ALTER TABLE "post_anaesthesia_care_unit_record_grade_rules" ADD CONSTRAINT "post_anaesthesia_care_unit_record_grade_rules_parameter_check" CHECK (parameter IN ('activity', 'respiration', 'circulation', 'consciousness', 'oxygen-saturation', 'padss', 'readiness')) NOT VALID;

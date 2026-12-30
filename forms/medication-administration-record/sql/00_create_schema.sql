-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS medication_administration_record;

COMMENT ON SCHEMA medication_administration_record IS
    'Namespace for the Inpatient Medication Administration Record (MAR) Safety Check form''s tables, functions and domains.';

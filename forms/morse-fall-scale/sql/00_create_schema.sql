-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS morse_fall_scale;

COMMENT ON SCHEMA morse_fall_scale IS
    'Namespace for the Morse Fall Scale (Inpatient Fall Risk) form''s tables, functions and domains.';

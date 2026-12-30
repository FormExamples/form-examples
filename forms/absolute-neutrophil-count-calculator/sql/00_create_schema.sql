-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS absolute_neutrophil_count_calculator;

COMMENT ON SCHEMA absolute_neutrophil_count_calculator IS
    'Namespace for the Absolute Neutrophil Count (ANC) & Neutropenic Sepsis Calculator form''s tables, functions and domains.';

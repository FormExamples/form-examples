-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS corrected_sodium_and_serum_osmolality_calculator;

COMMENT ON SCHEMA corrected_sodium_and_serum_osmolality_calculator IS
    'Namespace for the Corrected Sodium & Serum Osmolality Calculator form''s tables, functions and domains.';

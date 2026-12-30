-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS morphine_milligram_equivalents_calculator;

COMMENT ON SCHEMA morphine_milligram_equivalents_calculator IS
    'Namespace for the Morphine Milligram Equivalents (MME/day) Calculator form''s tables, functions and domains.';

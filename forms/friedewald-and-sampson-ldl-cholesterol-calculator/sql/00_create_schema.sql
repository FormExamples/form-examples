-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS friedewald_and_sampson_ldl_cholesterol_calculator;

COMMENT ON SCHEMA friedewald_and_sampson_ldl_cholesterol_calculator IS
    'Namespace for the LDL Cholesterol Calculator (Friedewald & NIH Sampson 2020) form''s tables, functions and domains.';

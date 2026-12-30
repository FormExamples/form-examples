-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS paediatric_schwartz_egfr_calculator;

COMMENT ON SCHEMA paediatric_schwartz_egfr_calculator IS
    'Namespace for the Paediatric eGFR Calculator (Bedside Schwartz Equation) form''s tables, functions and domains.';

-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS paediatric_weight_based_dose_calculator;

COMMENT ON SCHEMA paediatric_weight_based_dose_calculator IS
    'Namespace for the Paediatric Weight-Based Dose & Liquid Volume Calculator form''s tables, functions and domains.';

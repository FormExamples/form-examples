-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS creatinine_clearance_cockcroft_gault_calculator;

COMMENT ON SCHEMA creatinine_clearance_cockcroft_gault_calculator IS
    'Namespace for the Creatinine Clearance Calculator (Cockcroft-Gault) form''s tables, functions and domains.';

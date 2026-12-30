-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS homa_ir_insulin_resistance_calculator;

COMMENT ON SCHEMA homa_ir_insulin_resistance_calculator IS
    'Namespace for the HOMA-IR Insulin Resistance Calculator form''s tables, functions and domains.';

-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS ankle_brachial_pressure_index_calculator;

COMMENT ON SCHEMA ankle_brachial_pressure_index_calculator IS
    'Namespace for the Ankle-Brachial Pressure Index (ABPI / ABI) Calculator form''s tables, functions and domains.';

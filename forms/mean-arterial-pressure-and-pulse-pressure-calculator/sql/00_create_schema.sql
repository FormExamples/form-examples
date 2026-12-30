-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS mean_arterial_pressure_and_pulse_pressure_calculator;

COMMENT ON SCHEMA mean_arterial_pressure_and_pulse_pressure_calculator IS
    'Namespace for the Mean Arterial Pressure (MAP), Pulse Pressure & Shock Index Calculator form''s tables, functions and domains.';

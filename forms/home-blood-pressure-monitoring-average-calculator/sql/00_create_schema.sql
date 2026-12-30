-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS home_blood_pressure_monitoring_average_calculator;

COMMENT ON SCHEMA home_blood_pressure_monitoring_average_calculator IS
    'Namespace for the Home Blood Pressure Monitoring (HBPM) Average Calculator (NICE NG136) form''s tables, functions and domains.';

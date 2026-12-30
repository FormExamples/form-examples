-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS target_heart_rate_and_karvonen_zone_calculator;

COMMENT ON SCHEMA target_heart_rate_and_karvonen_zone_calculator IS
    'Namespace for the Target Heart Rate & Karvonen Training Zone Calculator form''s tables, functions and domains.';

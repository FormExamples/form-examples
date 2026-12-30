-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS body_fat_percentage_navy_calculator;

COMMENT ON SCHEMA body_fat_percentage_navy_calculator IS
    'Namespace for the US Navy Circumference Body Fat Percentage Calculator form''s tables, functions and domains.';

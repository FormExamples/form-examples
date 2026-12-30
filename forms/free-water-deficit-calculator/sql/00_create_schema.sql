-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS free_water_deficit_calculator;

COMMENT ON SCHEMA free_water_deficit_calculator IS
    'Namespace for the Free Water Deficit Calculator in Hypernatraemia form''s tables, functions and domains.';

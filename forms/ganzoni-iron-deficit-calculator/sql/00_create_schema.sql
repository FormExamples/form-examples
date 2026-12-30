-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS ganzoni_iron_deficit_calculator;

COMMENT ON SCHEMA ganzoni_iron_deficit_calculator IS
    'Namespace for the Ganzoni Formula IV Iron Deficit Calculator form''s tables, functions and domains.';

-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS maddrey_discriminant_function_for_alcoholic_hepatitis;

COMMENT ON SCHEMA maddrey_discriminant_function_for_alcoholic_hepatitis IS
    'Namespace for the Maddrey''s Discriminant Function for Alcoholic Hepatitis form''s tables, functions and domains.';

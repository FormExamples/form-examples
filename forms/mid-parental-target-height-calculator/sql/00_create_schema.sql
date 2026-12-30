-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS mid_parental_target_height_calculator;

COMMENT ON SCHEMA mid_parental_target_height_calculator IS
    'Namespace for the Mid-Parental Target Height Calculator (Tanner Formula) form''s tables, functions and domains.';

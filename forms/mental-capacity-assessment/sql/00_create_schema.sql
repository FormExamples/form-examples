-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS mental_capacity_assessment;

COMMENT ON SCHEMA mental_capacity_assessment IS
    'Namespace for the Mental Capacity Assessment (MCA 2005) form''s tables, functions and domains.';

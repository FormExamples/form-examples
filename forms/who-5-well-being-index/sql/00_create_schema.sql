-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS who_5_well_being_index;

COMMENT ON SCHEMA who_5_well_being_index IS
    'Namespace for the WHO-5 Well-Being Index form''s tables, functions and domains.';

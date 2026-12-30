-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS westley_croup_score;

COMMENT ON SCHEMA westley_croup_score IS
    'Namespace for the Westley Croup Severity Score form''s tables, functions and domains.';

-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS fib_4_index_for_liver_fibrosis;

COMMENT ON SCHEMA fib_4_index_for_liver_fibrosis IS
    'Namespace for the FIB-4 Index for Liver Fibrosis form''s tables, functions and domains.';

-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS basdai_ankylosing_spondylitis_index;

COMMENT ON SCHEMA basdai_ankylosing_spondylitis_index IS
    'Namespace for the BASDAI — Bath Ankylosing Spondylitis Disease Activity Index form''s tables, functions and domains.';

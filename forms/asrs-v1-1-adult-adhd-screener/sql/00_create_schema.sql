-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS asrs_v1_1_adult_adhd_screener;

COMMENT ON SCHEMA asrs_v1_1_adult_adhd_screener IS
    'Namespace for the WHO Adult ADHD Self-Report Scale (ASRS v1.1) form''s tables, functions and domains.';

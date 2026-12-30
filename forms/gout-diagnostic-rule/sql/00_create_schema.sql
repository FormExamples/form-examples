-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS gout_diagnostic_rule;

COMMENT ON SCHEMA gout_diagnostic_rule IS
    'Namespace for the Acute Gout Clinical Diagnostic Rule (Janssens) form''s tables, functions and domains.';

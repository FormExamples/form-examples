-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS estimated_due_date_and_gestational_age_calculator;

COMMENT ON SCHEMA estimated_due_date_and_gestational_age_calculator IS
    'Namespace for the Estimated Due Date (Naegele''s Rule) & Gestational Age Calculator form''s tables, functions and domains.';

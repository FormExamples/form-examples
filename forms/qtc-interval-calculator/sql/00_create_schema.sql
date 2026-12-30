-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS qtc_interval_calculator;

COMMENT ON SCHEMA qtc_interval_calculator IS
    'Namespace for the QTc Interval Calculator (Fridericia & Bazett) form''s tables, functions and domains.';

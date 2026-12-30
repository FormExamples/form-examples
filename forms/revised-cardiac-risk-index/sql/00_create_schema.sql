-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS revised_cardiac_risk_index;

COMMENT ON SCHEMA revised_cardiac_risk_index IS
    'Namespace for the Revised Cardiac Risk Index (Lee RCRI) form''s tables, functions and domains.';

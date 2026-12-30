-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS findrisc_type_2_diabetes_risk_score;

COMMENT ON SCHEMA findrisc_type_2_diabetes_risk_score IS
    'Namespace for the FINDRISC Type 2 Diabetes Risk Score form''s tables, functions and domains.';

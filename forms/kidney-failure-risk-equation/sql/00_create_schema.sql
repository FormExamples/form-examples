-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS kidney_failure_risk_equation;

COMMENT ON SCHEMA kidney_failure_risk_equation IS
    'Namespace for the Kidney Failure Risk Equation (KFRE 4-Variable) form''s tables, functions and domains.';

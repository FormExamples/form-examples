-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS nhs_vte_risk_assessment;

COMMENT ON SCHEMA nhs_vte_risk_assessment IS
    'Namespace for the NHS National VTE Risk Assessment (NICE NG89) form''s tables, functions and domains.';

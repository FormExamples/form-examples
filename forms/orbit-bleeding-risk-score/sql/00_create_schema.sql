-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS orbit_bleeding_risk_score;

COMMENT ON SCHEMA orbit_bleeding_risk_score IS
    'Namespace for the ORBIT-AF Bleeding Risk Score form''s tables, functions and domains.';

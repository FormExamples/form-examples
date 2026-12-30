-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS pecarn_paediatric_head_injury_rule;

COMMENT ON SCHEMA pecarn_paediatric_head_injury_rule IS
    'Namespace for the PECARN Paediatric Head Injury Rule form''s tables, functions and domains.';

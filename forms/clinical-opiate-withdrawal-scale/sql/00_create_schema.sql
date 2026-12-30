-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS clinical_opiate_withdrawal_scale;

COMMENT ON SCHEMA clinical_opiate_withdrawal_scale IS
    'Namespace for the Clinical Opiate Withdrawal Scale (COWS) form''s tables, functions and domains.';

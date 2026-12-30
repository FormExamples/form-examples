-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS ciwa_ar_alcohol_withdrawal_scale;

COMMENT ON SCHEMA ciwa_ar_alcohol_withdrawal_scale IS
    'Namespace for the CIWA-Ar Alcohol Withdrawal Scale form''s tables, functions and domains.';

-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS adult_safeguarding_referral;

COMMENT ON SCHEMA adult_safeguarding_referral IS
    'Namespace for the Adult Safeguarding Referral (Care Act 2014 s.42) form''s tables, functions and domains.';

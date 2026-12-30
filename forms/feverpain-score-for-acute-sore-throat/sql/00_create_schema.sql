-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS feverpain_score_for_acute_sore_throat;

COMMENT ON SCHEMA feverpain_score_for_acute_sore_throat IS
    'Namespace for the FeverPAIN Score for Acute Sore Throat form''s tables, functions and domains.';

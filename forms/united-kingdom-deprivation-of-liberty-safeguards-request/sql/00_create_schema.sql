-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS united_kingdom_deprivation_of_liberty_safeguards_request;

COMMENT ON SCHEMA united_kingdom_deprivation_of_liberty_safeguards_request IS
    'Namespace for the UK Deprivation of Liberty Safeguards (DoLS Form 1) Request form''s tables, functions and domains.';

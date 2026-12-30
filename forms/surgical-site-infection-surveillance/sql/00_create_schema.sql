-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS surgical_site_infection_surveillance;

COMMENT ON SCHEMA surgical_site_infection_surveillance IS
    'Namespace for the Surgical Site Infection (SSI) Surveillance Form form''s tables, functions and domains.';

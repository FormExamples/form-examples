-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS united_kingdom_notifiable_infectious_disease_report;

COMMENT ON SCHEMA united_kingdom_notifiable_infectious_disease_report IS
    'Namespace for the UK Notifiable Infectious Disease Report (UKHSA NOIDS) form''s tables, functions and domains.';

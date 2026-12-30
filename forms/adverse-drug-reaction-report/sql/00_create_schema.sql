-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS adverse_drug_reaction_report;

COMMENT ON SCHEMA adverse_drug_reaction_report IS
    'Namespace for the Adverse Drug Reaction (ADR) Report & Naranjo Scale form''s tables, functions and domains.';

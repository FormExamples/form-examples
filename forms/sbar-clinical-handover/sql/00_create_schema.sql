-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS sbar_clinical_handover;

COMMENT ON SCHEMA sbar_clinical_handover IS
    'Namespace for the SBAR Clinical Handover & Escalation form''s tables, functions and domains.';

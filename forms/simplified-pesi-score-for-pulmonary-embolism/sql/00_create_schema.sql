-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS simplified_pesi_score_for_pulmonary_embolism;

COMMENT ON SCHEMA simplified_pesi_score_for_pulmonary_embolism IS
    'Namespace for the Simplified PESI (sPESI) Score for Pulmonary Embolism form''s tables, functions and domains.';

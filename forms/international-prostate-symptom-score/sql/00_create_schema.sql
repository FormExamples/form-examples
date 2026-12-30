-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS international_prostate_symptom_score;

COMMENT ON SCHEMA international_prostate_symptom_score IS
    'Namespace for the International Prostate Symptom Score (IPSS) form''s tables, functions and domains.';

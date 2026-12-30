-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS phq_9_depression_scale;

COMMENT ON SCHEMA phq_9_depression_scale IS
    'Namespace for the PHQ-9 Patient Health Questionnaire (Depression Severity) form''s tables, functions and domains.';

-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS stop_bang_sleep_apnoea_screening;

COMMENT ON SCHEMA stop_bang_sleep_apnoea_screening IS
    'Namespace for the STOP-BANG Sleep Apnoea Screening Questionnaire form''s tables, functions and domains.';

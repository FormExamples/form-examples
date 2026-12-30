-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS m_chat_rf_autism_screening;

COMMENT ON SCHEMA m_chat_rf_autism_screening IS
    'Namespace for the M-CHAT-R/F Toddler Autism Screening form''s tables, functions and domains.';

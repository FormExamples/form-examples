-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS alvarado_score_for_appendicitis;

COMMENT ON SCHEMA alvarado_score_for_appendicitis IS
    'Namespace for the Alvarado Score for Acute Appendicitis (MANTRELS) form''s tables, functions and domains.';

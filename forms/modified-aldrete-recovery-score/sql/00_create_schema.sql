-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS modified_aldrete_recovery_score;

COMMENT ON SCHEMA modified_aldrete_recovery_score IS
    'Namespace for the Modified Aldrete Post-Anaesthesia Recovery Score form''s tables, functions and domains.';

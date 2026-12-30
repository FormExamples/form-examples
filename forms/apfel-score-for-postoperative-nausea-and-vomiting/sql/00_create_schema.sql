-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS apfel_score_for_postoperative_nausea_and_vomiting;

COMMENT ON SCHEMA apfel_score_for_postoperative_nausea_and_vomiting IS
    'Namespace for the Apfel Score for Postoperative Nausea and Vomiting (PONV) form''s tables, functions and domains.';

-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS four_ts_score_for_heparin_induced_thrombocytopenia;

COMMENT ON SCHEMA four_ts_score_for_heparin_induced_thrombocytopenia IS
    'Namespace for the 4Ts Score for Heparin-Induced Thrombocytopenia (HIT) form''s tables, functions and domains.';

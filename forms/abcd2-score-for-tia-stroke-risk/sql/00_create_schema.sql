-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS abcd2_score_for_tia_stroke_risk;

COMMENT ON SCHEMA abcd2_score_for_tia_stroke_risk IS
    'Namespace for the ABCD2 Score for TIA Stroke Risk form''s tables, functions and domains.';

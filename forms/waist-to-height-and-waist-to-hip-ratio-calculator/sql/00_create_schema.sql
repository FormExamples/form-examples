-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS waist_to_height_and_waist_to_hip_ratio_calculator;

COMMENT ON SCHEMA waist_to_height_and_waist_to_hip_ratio_calculator IS
    'Namespace for the Waist-to-Height Ratio (NICE NG246) & Waist-to-Hip Ratio Calculator form''s tables, functions and domains.';

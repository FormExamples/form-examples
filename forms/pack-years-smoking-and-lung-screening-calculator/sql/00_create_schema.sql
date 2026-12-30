-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS pack_years_smoking_and_lung_screening_calculator;

COMMENT ON SCHEMA pack_years_smoking_and_lung_screening_calculator IS
    'Namespace for the Smoking Pack-Years & Lung Cancer Screening Eligibility Calculator form''s tables, functions and domains.';

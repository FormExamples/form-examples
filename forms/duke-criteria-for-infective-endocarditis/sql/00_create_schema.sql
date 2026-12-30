-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS duke_criteria_for_infective_endocarditis;

COMMENT ON SCHEMA duke_criteria_for_infective_endocarditis IS
    'Namespace for the 2023 Duke-ISCVID Criteria for Infective Endocarditis form''s tables, functions and domains.';

CREATE TABLE united_kingdom_driver_and_vehicle_licensing_agency_v1_form.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES united_kingdom_driver_and_vehicle_licensing_agency_v1_form.assessment(id) ON DELETE CASCADE,
    result_category VARCHAR(100) NOT NULL DEFAULT '',
    result_score NUMERIC,
    result_notes TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON united_kingdom_driver_and_vehicle_licensing_agency_v1_form.grade
    FOR EACH ROW
    EXECUTE FUNCTION united_kingdom_driver_and_vehicle_licensing_agency_v1_form.set_updated_at();

COMMENT ON TABLE united_kingdom_driver_and_vehicle_licensing_agency_v1_form.grade IS 'Computed grading / scoring result. One-to-one child of assessment. The result_category column holds a form-specific label (e.g. Low, Moderate, High, or Complete/Incomplete); result_score is optional for numeric instruments.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_v1_form.grade.assessment_id IS 'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_v1_form.grade.result_category IS 'Form-specific outcome label.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_v1_form.grade.result_score IS 'Optional numeric score for quantitative instruments.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_v1_form.grade.result_notes IS 'Free-text clinician notes accompanying the result.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_v1_form.grade.graded_at IS 'Timestamp when the grading was computed.';

COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_v1_form.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_v1_form.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_v1_form.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_v1_form.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_v1_form.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_v1_form.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

CREATE TABLE ophthalmology_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES ophthalmology_assessment.assessment(id) ON DELETE CASCADE,
    visual_acuity_grade VARCHAR(30) NOT NULL DEFAULT ''
        CHECK (visual_acuity_grade IN ('normal', 'mild', 'moderate', 'severe', 'near-blindness', 'blindness', '')),
    best_corrected_va_right VARCHAR(20) NOT NULL DEFAULT '',
    best_corrected_va_left VARCHAR(20) NOT NULL DEFAULT '',
    better_eye_va VARCHAR(20) NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON ophthalmology_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION ophthalmology_assessment.set_updated_at();

COMMENT ON TABLE ophthalmology_assessment.grade IS
    'Computed visual acuity grading result for the ophthalmology assessment. One-to-one child of assessment.';
COMMENT ON COLUMN ophthalmology_assessment.grade.visual_acuity_grade IS
    'Overall visual acuity grade: normal, mild, moderate, severe, or blindness. Empty while an answer it needs is missing. Rows stored before 2026-12-23 may hold near-blindness.';
COMMENT ON COLUMN ophthalmology_assessment.grade.best_corrected_va_right IS
    'Best corrected visual acuity of the right eye used for grading.';
COMMENT ON COLUMN ophthalmology_assessment.grade.best_corrected_va_left IS
    'Best corrected visual acuity of the left eye used for grading.';
COMMENT ON COLUMN ophthalmology_assessment.grade.better_eye_va IS
    'Visual acuity of the better eye used for overall grading.';
COMMENT ON COLUMN ophthalmology_assessment.grade.graded_at IS
    'Timestamp when the visual acuity grading was computed.';

COMMENT ON COLUMN ophthalmology_assessment.grade.assessment_id IS
    'Foreign key to the assessment table.';
COMMENT ON COLUMN ophthalmology_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN ophthalmology_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN ophthalmology_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN ophthalmology_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN ophthalmology_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN ophthalmology_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

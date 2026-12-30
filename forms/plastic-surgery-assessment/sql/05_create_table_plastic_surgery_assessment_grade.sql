CREATE TABLE plastic_surgery_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES plastic_surgery_assessment.assessment(id) ON DELETE CASCADE,
    asa_class VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (asa_class IN ('I', 'II', 'III', 'IV', 'V', '')),
    wound_class VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (wound_class IN ('clean', 'clean-contaminated', 'contaminated', 'dirty', '')),
    complexity_score VARCHAR(5) NOT NULL DEFAULT ''
        CHECK (complexity_score IN ('1', '2', '3', '4', '')),
    overall_risk_level VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (overall_risk_level IN ('low', 'moderate', 'high', 'critical', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON plastic_surgery_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION plastic_surgery_assessment.set_updated_at();

COMMENT ON TABLE plastic_surgery_assessment.grade IS
    'Computed plastic surgery grading result. ASA Class I-V, Wound Classification, and Surgical Complexity. One-to-one child of assessment.';
COMMENT ON COLUMN plastic_surgery_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN plastic_surgery_assessment.grade.asa_class IS
    'ASA Physical Status Classification: I, II, III, IV, V, or empty.';
COMMENT ON COLUMN plastic_surgery_assessment.grade.wound_class IS
    'CDC Wound Classification: clean, clean-contaminated, contaminated, dirty, or empty.';
COMMENT ON COLUMN plastic_surgery_assessment.grade.complexity_score IS
    'Surgical complexity score: 1 (minor), 2 (intermediate), 3 (major), 4 (major plus/emergency), or empty.';
COMMENT ON COLUMN plastic_surgery_assessment.grade.overall_risk_level IS
    'Overall surgical risk level: low, moderate, high, critical, or empty.';
COMMENT ON COLUMN plastic_surgery_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN plastic_surgery_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN plastic_surgery_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN plastic_surgery_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN plastic_surgery_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN plastic_surgery_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN plastic_surgery_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

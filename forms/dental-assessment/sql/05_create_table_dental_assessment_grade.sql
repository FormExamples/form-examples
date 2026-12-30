CREATE TABLE dental_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES dental_assessment.assessment(id) ON DELETE CASCADE,
    dmft_score INTEGER
        CHECK (dmft_score >= 0 AND dmft_score <= 28),
    decayed_count INTEGER
        CHECK (decayed_count >= 0 AND decayed_count <= 28),
    missing_count INTEGER
        CHECK (missing_count >= 0 AND missing_count <= 28),
    filled_count INTEGER
        CHECK (filled_count >= 0 AND filled_count <= 28),
    severity_level VARCHAR(20) NOT NULL DEFAULT ''
        CHECK (severity_level IN ('caries-free', 'very-low', 'low', 'moderate', 'high', 'very-high', '')),
    periodontal_risk VARCHAR(10) NOT NULL DEFAULT 'low'
        CHECK (periodontal_risk IN ('low', 'moderate', 'high')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON dental_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION dental_assessment.set_updated_at();

COMMENT ON TABLE dental_assessment.grade IS
    'Computed DMFT grading result for dental assessment. One-to-one child of assessment.';
COMMENT ON COLUMN dental_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN dental_assessment.grade.dmft_score IS
    'Total DMFT score (D + M + F), range 0-28. Null while an answer it needs is missing.';
COMMENT ON COLUMN dental_assessment.grade.decayed_count IS
    'Number of decayed teeth contributing to the score. Null while an answer it needs is missing.';
COMMENT ON COLUMN dental_assessment.grade.missing_count IS
    'Number of missing teeth contributing to the score. Null while an answer it needs is missing.';
COMMENT ON COLUMN dental_assessment.grade.filled_count IS
    'Number of filled teeth contributing to the score. Null while an answer it needs is missing.';
COMMENT ON COLUMN dental_assessment.grade.severity_level IS
    'DMFT severity classification: caries-free (0), very-low (1-4), low (5-8), moderate (9-13), high (14-17), or very-high (18 or more). Empty while an answer it needs is missing.';
COMMENT ON COLUMN dental_assessment.grade.periodontal_risk IS
    'Overall periodontal risk level derived from the periodontal assessment.';
COMMENT ON COLUMN dental_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN dental_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN dental_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN dental_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN dental_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN dental_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN dental_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

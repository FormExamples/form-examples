CREATE TABLE gastroenterology_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES gastroenterology_assessment.assessment(id) ON DELETE CASCADE,
    severity_score INTEGER
        CHECK (severity_score >= 0),
    severity_level VARCHAR(15) NOT NULL DEFAULT ''
        CHECK (severity_level IN ('minimal', 'mild', 'moderate', 'severe', 'very-severe', '')),
    red_flag_count INTEGER NOT NULL DEFAULT 0
        CHECK (red_flag_count >= 0),
    urgent_referral_recommended BOOLEAN NOT NULL DEFAULT FALSE,
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON gastroenterology_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION gastroenterology_assessment.set_updated_at();

COMMENT ON TABLE gastroenterology_assessment.grade IS
    'Computed GI Symptom Severity Score grading result for gastroenterology assessment. One-to-one child of assessment.';
COMMENT ON COLUMN gastroenterology_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN gastroenterology_assessment.grade.severity_score IS
    'Composite GI symptom severity score. Null while an answer it needs is missing.';
COMMENT ON COLUMN gastroenterology_assessment.grade.severity_level IS
    'Overall severity classification: minimal, mild, moderate, severe, or very-severe. Empty while an answer it needs is missing.';
COMMENT ON COLUMN gastroenterology_assessment.grade.red_flag_count IS
    'Number of red flag symptoms detected.';
COMMENT ON COLUMN gastroenterology_assessment.grade.urgent_referral_recommended IS
    'Whether urgent specialist referral is recommended based on red flags.';
COMMENT ON COLUMN gastroenterology_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN gastroenterology_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN gastroenterology_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN gastroenterology_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN gastroenterology_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN gastroenterology_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN gastroenterology_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

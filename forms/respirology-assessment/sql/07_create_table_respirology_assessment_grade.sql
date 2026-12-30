CREATE TABLE respirology_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES respirology_assessment.assessment(id) ON DELETE CASCADE,
    mrc_grade INTEGER
        CHECK (mrc_grade >= 1 AND mrc_grade <= 5),
    mrc_description VARCHAR(100) NOT NULL DEFAULT '',
    overall_severity VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (overall_severity IN ('mild', 'moderate', 'severe', 'very-severe', '')),
    functional_impairment VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (functional_impairment IN ('minimal', 'mild', 'moderate', 'severe', '')),
    composite_score INTEGER NOT NULL DEFAULT 0
        CHECK (composite_score >= 0),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON respirology_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION respirology_assessment.set_updated_at();

COMMENT ON TABLE respirology_assessment.grade IS
    'Computed MRC (Medical Research Council) Dyspnoea Scale result. Grade 1-5, with higher grades indicating worse breathlessness. One-to-one child of assessment.';
COMMENT ON COLUMN respirology_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN respirology_assessment.grade.mrc_grade IS
    'MRC dyspnoea grade: 1=strenuous exercise only, 2=hurrying on flat, 3=slower than peers, 4=stops after 100m, 5=too breathless to leave house. Null while an answer it needs is missing.';
COMMENT ON COLUMN respirology_assessment.grade.mrc_description IS
    'Human-readable description of the MRC dyspnoea grade.';
COMMENT ON COLUMN respirology_assessment.grade.overall_severity IS
    'Overall respiratory disease severity: mild, moderate, severe, very-severe, or empty.';
COMMENT ON COLUMN respirology_assessment.grade.functional_impairment IS
    'Overall functional impairment: minimal, mild, moderate, severe, or empty.';
COMMENT ON COLUMN respirology_assessment.grade.composite_score IS
    'Aggregate composite score across all respiratory domains.';
COMMENT ON COLUMN respirology_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN respirology_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN respirology_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN respirology_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN respirology_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN respirology_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN respirology_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

CREATE TABLE psychiatry_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES psychiatry_assessment.assessment(id) ON DELETE CASCADE,
    gaf_score INTEGER
        CHECK (gaf_score >= 1 AND gaf_score <= 100),
    gaf_rationale TEXT NOT NULL DEFAULT '',
    gaf_category VARCHAR(50) NOT NULL DEFAULT ''
        CHECK (gaf_category IN (
            'superior-functioning',
            'absent-minimal-symptoms',
            'transient-symptoms',
            'mild-symptoms',
            'moderate-symptoms',
            'serious-symptoms',
            'impaired-reality-testing',
            'behaviour-influenced-by-delusions',
            'danger-of-hurting-self-others',
            'persistent-danger',
            ''
        )),
    symptom_severity VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (symptom_severity IN ('minimal', 'mild', 'moderate', 'severe', 'extreme', '')),
    functional_impairment VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (functional_impairment IN ('minimal', 'mild', 'moderate', 'severe', 'extreme', '')),
    risk_classification VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (risk_classification IN ('low', 'moderate', 'high', 'imminent', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON psychiatry_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION psychiatry_assessment.set_updated_at();

COMMENT ON TABLE psychiatry_assessment.grade IS
    'Computed GAF (Global Assessment of Functioning) score. Range 1-100, with higher scores indicating better functioning. One-to-one child of assessment.';
COMMENT ON COLUMN psychiatry_assessment.grade.assessment_id IS
    'Foreign key to the parent assessment (unique, enforcing 1:1).';
COMMENT ON COLUMN psychiatry_assessment.grade.gaf_score IS
    'GAF score (1-100), as rated by the clinician: 91-100 superior functioning, 51-60 moderate symptoms, 1-10 persistent danger. Null when not rated.';
COMMENT ON COLUMN psychiatry_assessment.grade.gaf_rationale IS
    'Reasons the clinician gave for the GAF score.';
COMMENT ON COLUMN psychiatry_assessment.grade.gaf_category IS
    'GAF descriptive category corresponding to the score decile.';
COMMENT ON COLUMN psychiatry_assessment.grade.symptom_severity IS
    'Overall symptom severity: minimal, mild, moderate, severe, extreme, or empty.';
COMMENT ON COLUMN psychiatry_assessment.grade.functional_impairment IS
    'Overall functional impairment level: minimal, mild, moderate, severe, extreme, or empty.';
COMMENT ON COLUMN psychiatry_assessment.grade.risk_classification IS
    'Overall risk classification: low, moderate, high, imminent, or empty.';
COMMENT ON COLUMN psychiatry_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN psychiatry_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN psychiatry_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN psychiatry_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN psychiatry_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN psychiatry_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN psychiatry_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

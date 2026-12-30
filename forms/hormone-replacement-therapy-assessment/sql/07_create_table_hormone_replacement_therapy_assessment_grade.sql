CREATE TABLE hormone_replacement_therapy_assessment.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    assessment_id UUID NOT NULL UNIQUE
        REFERENCES hormone_replacement_therapy_assessment.assessment(id) ON DELETE CASCADE,
    mrs_total_score INTEGER
        CHECK (mrs_total_score >= 0 AND mrs_total_score <= 44),
    somatic_subscale_score INTEGER
        CHECK (somatic_subscale_score >= 0 AND somatic_subscale_score <= 16),
    psychological_subscale_score INTEGER
        CHECK (psychological_subscale_score >= 0 AND psychological_subscale_score <= 16),
    urogenital_subscale_score INTEGER
        CHECK (urogenital_subscale_score >= 0 AND urogenital_subscale_score <= 12),
    overall_severity VARCHAR(15) NOT NULL DEFAULT ''
        CHECK (overall_severity IN ('No/Minimal', 'Mild', 'Moderate', 'Severe', '')),
    hrt_eligibility VARCHAR(25) NOT NULL DEFAULT ''
        CHECK (hrt_eligibility IN ('Favourable', 'Acceptable', 'Cautious', 'Contraindicated', 'eligible', 'eligible-with-caution', '')),
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON hormone_replacement_therapy_assessment.grade
    FOR EACH ROW
    EXECUTE FUNCTION hormone_replacement_therapy_assessment.set_updated_at();

COMMENT ON TABLE hormone_replacement_therapy_assessment.grade IS
    'Computed Menopause Rating Scale result with HRT eligibility determination. One-to-one child of assessment.';
COMMENT ON COLUMN hormone_replacement_therapy_assessment.grade.mrs_total_score IS
    'MRS total score across all 11 items (0-44). Null while an answer it needs is missing.';
COMMENT ON COLUMN hormone_replacement_therapy_assessment.grade.somatic_subscale_score IS
    'Somatic subscale score (hot flushes, heart, sleep, joint/muscle), range 0-16. Null while an answer it needs is missing.';
COMMENT ON COLUMN hormone_replacement_therapy_assessment.grade.psychological_subscale_score IS
    'Psychological subscale score (depressive mood, irritability, anxiety, exhaustion), range 0-16. Null while an answer it needs is missing.';
COMMENT ON COLUMN hormone_replacement_therapy_assessment.grade.urogenital_subscale_score IS
    'Urogenital subscale score (sexual, bladder, vaginal dryness), range 0-12. Null while an answer it needs is missing.';
COMMENT ON COLUMN hormone_replacement_therapy_assessment.grade.overall_severity IS
    'Overall symptom severity: No/Minimal, Mild, Moderate, or Severe. Empty while an answer it needs is missing.';
COMMENT ON COLUMN hormone_replacement_therapy_assessment.grade.hrt_eligibility IS
    'HRT eligibility: Favourable, Acceptable, Cautious, or Contraindicated. Empty while an answer it needs is missing. Rows stored before 2026-12-23 may hold eligible or eligible-with-caution.';
COMMENT ON COLUMN hormone_replacement_therapy_assessment.grade.graded_at IS
    'Timestamp when the grading was computed.';

COMMENT ON COLUMN hormone_replacement_therapy_assessment.grade.assessment_id IS
    'Foreign key to the assessment table.';
COMMENT ON COLUMN hormone_replacement_therapy_assessment.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN hormone_replacement_therapy_assessment.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN hormone_replacement_therapy_assessment.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN hormone_replacement_therapy_assessment.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN hormone_replacement_therapy_assessment.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN hormone_replacement_therapy_assessment.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

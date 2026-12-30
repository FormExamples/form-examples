-- Computed PASI — Psoriasis Area and Severity Index grading result.

CREATE TABLE pasi_psoriasis_area_and_severity_index.pasi_psoriasis_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    pasi_psoriasis_id UUID NOT NULL UNIQUE REFERENCES pasi_psoriasis_area_and_severity_index.pasi_psoriasis(id) ON DELETE CASCADE,

    score NUMERIC(4,1),
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('mild-psoriasis', 'moderate-psoriasis', 'severe-psoriasis', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_pasi_psoriasis_grade_updated_at
    BEFORE UPDATE ON pasi_psoriasis_area_and_severity_index.pasi_psoriasis_grade
    FOR EACH ROW
    EXECUTE FUNCTION pasi_psoriasis_area_and_severity_index.set_updated_at();

COMMENT ON TABLE pasi_psoriasis_area_and_severity_index.pasi_psoriasis_grade IS 'Computed PASI — Psoriasis Area and Severity Index grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis_grade.pasi_psoriasis_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis_grade.score IS 'Computed PASI score (0.0-72.0).';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis_grade.risk_band IS 'PASI severity band.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis_grade.recommended_action IS 'Recommended psoriasis therapy.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN pasi_psoriasis_area_and_severity_index.pasi_psoriasis_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

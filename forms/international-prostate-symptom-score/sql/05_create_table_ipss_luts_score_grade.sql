-- Computed International Prostate Symptom Score (IPSS) grading result.

CREATE TABLE international_prostate_symptom_score.ipss_luts_score_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    ipss_luts_score_id UUID NOT NULL UNIQUE REFERENCES international_prostate_symptom_score.ipss_luts_score(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(20) NOT NULL DEFAULT '' CHECK (risk_band IN ('mild-luts', 'moderate-luts', 'severe-luts', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_ipss_luts_score_grade_updated_at
    BEFORE UPDATE ON international_prostate_symptom_score.ipss_luts_score_grade
    FOR EACH ROW
    EXECUTE FUNCTION international_prostate_symptom_score.set_updated_at();

COMMENT ON TABLE international_prostate_symptom_score.ipss_luts_score_grade IS 'Computed International Prostate Symptom Score (IPSS) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score_grade.ipss_luts_score_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score_grade.score IS 'Total IPSS symptom score (0-35).';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score_grade.risk_band IS 'LUTS severity band.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score_grade.recommended_action IS 'Recommended urology management.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN international_prostate_symptom_score.ipss_luts_score_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

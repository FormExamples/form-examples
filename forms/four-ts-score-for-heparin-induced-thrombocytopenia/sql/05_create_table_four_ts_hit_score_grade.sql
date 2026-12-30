-- Computed 4Ts Score for Heparin-Induced Thrombocytopenia (HIT) grading result.

CREATE TABLE four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    four_ts_hit_score_id UUID NOT NULL UNIQUE REFERENCES four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-probability', 'intermediate-probability', 'high-probability', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_four_ts_hit_score_grade_updated_at
    BEFORE UPDATE ON four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score_grade
    FOR EACH ROW
    EXECUTE FUNCTION four_ts_score_for_heparin_induced_thrombocytopenia.set_updated_at();

COMMENT ON TABLE four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score_grade IS 'Computed 4Ts Score for Heparin-Induced Thrombocytopenia (HIT) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score_grade.four_ts_hit_score_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score_grade.score IS 'Total 4Ts score (0-8).';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score_grade.risk_band IS 'HIT probability band.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score_grade.recommended_action IS 'Recommended anticoagulation action.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

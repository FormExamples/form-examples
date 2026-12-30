-- Computed Simplified PESI (sPESI) Score for Pulmonary Embolism grading result.

CREATE TABLE simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    simplified_pesi_score_id UUID NOT NULL UNIQUE REFERENCES simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(15) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-risk', 'high-risk', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_simplified_pesi_score_grade_updated_at
    BEFORE UPDATE ON simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score_grade
    FOR EACH ROW
    EXECUTE FUNCTION simplified_pesi_score_for_pulmonary_embolism.set_updated_at();

COMMENT ON TABLE simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score_grade IS 'Computed Simplified PESI (sPESI) Score for Pulmonary Embolism grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score_grade.simplified_pesi_score_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score_grade.score IS 'Total sPESI score (0-6).';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score_grade.risk_band IS '30-day PE mortality risk band.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score_grade.recommended_action IS 'Recommended PE disposition.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN simplified_pesi_score_for_pulmonary_embolism.simplified_pesi_score_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

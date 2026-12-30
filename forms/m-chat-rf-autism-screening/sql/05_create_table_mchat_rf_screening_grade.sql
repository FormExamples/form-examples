-- Computed M-CHAT-R/F Toddler Autism Screening grading result.

CREATE TABLE m_chat_rf_autism_screening.mchat_rf_screening_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    mchat_rf_screening_id UUID NOT NULL UNIQUE REFERENCES m_chat_rf_autism_screening.mchat_rf_screening(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(15) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-risk', 'medium-risk', 'high-risk', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_mchat_rf_screening_grade_updated_at
    BEFORE UPDATE ON m_chat_rf_autism_screening.mchat_rf_screening_grade
    FOR EACH ROW
    EXECUTE FUNCTION m_chat_rf_autism_screening.set_updated_at();

COMMENT ON TABLE m_chat_rf_autism_screening.mchat_rf_screening_grade IS 'Computed M-CHAT-R/F Toddler Autism Screening grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening_grade.mchat_rf_screening_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening_grade.score IS 'Total M-CHAT-R score (0-20).';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening_grade.risk_band IS 'Autism screening risk band.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening_grade.recommended_action IS 'Recommended follow-up / referral pathway.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

-- Computed MASCC Risk Index for Febrile Neutropenia grading result.

CREATE TABLE mascc_febrile_neutropenia_risk_index.mascc_risk_index_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    mascc_risk_index_id UUID NOT NULL UNIQUE REFERENCES mascc_febrile_neutropenia_risk_index.mascc_risk_index(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-risk-outpatient-eligible', 'high-risk-inpatient-iv-therapy', 'very-high-risk-critical-care', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_mascc_risk_index_grade_updated_at
    BEFORE UPDATE ON mascc_febrile_neutropenia_risk_index.mascc_risk_index_grade
    FOR EACH ROW
    EXECUTE FUNCTION mascc_febrile_neutropenia_risk_index.set_updated_at();

COMMENT ON TABLE mascc_febrile_neutropenia_risk_index.mascc_risk_index_grade IS 'Computed MASCC Risk Index for Febrile Neutropenia grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index_grade.mascc_risk_index_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index_grade.score IS 'MASCC risk index score (0-26).';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index_grade.risk_band IS 'Febrile neutropenia risk band.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index_grade.recommended_action IS 'Recommended febrile neutropenia disposition.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN mascc_febrile_neutropenia_risk_index.mascc_risk_index_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

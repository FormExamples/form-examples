-- Computed Adverse Drug Reaction (ADR) Report & Naranjo Scale grading result.

CREATE TABLE adverse_drug_reaction_report.adverse_drug_reaction_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    adverse_drug_reaction_id UUID NOT NULL UNIQUE REFERENCES adverse_drug_reaction_report.adverse_drug_reaction(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(20) NOT NULL DEFAULT '' CHECK (risk_band IN ('doubtful-adr', 'possible-adr', 'probable-adr', 'definite-adr', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_adverse_drug_reaction_grade_updated_at
    BEFORE UPDATE ON adverse_drug_reaction_report.adverse_drug_reaction_grade
    FOR EACH ROW
    EXECUTE FUNCTION adverse_drug_reaction_report.set_updated_at();

COMMENT ON TABLE adverse_drug_reaction_report.adverse_drug_reaction_grade IS 'Computed Adverse Drug Reaction (ADR) Report & Naranjo Scale grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction_grade.adverse_drug_reaction_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction_grade.score IS 'Total Naranjo ADR probability score (-4 to +13).';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction_grade.risk_band IS 'Naranjo causality category.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction_grade.recommended_action IS 'Recommended pharmacovigilance action.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN adverse_drug_reaction_report.adverse_drug_reaction_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

-- Computed Acute Gout Clinical Diagnostic Rule (Janssens) grading result.

CREATE TABLE gout_diagnostic_rule.gout_diagnostic_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    gout_diagnostic_id UUID NOT NULL UNIQUE REFERENCES gout_diagnostic_rule.gout_diagnostic(id) ON DELETE CASCADE,

    score NUMERIC(4,1),
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-probability-gout', 'intermediate-consider-aspiration', 'high-probability-gout', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_gout_diagnostic_grade_updated_at
    BEFORE UPDATE ON gout_diagnostic_rule.gout_diagnostic_grade
    FOR EACH ROW
    EXECUTE FUNCTION gout_diagnostic_rule.set_updated_at();

COMMENT ON TABLE gout_diagnostic_rule.gout_diagnostic_grade IS 'Computed Acute Gout Clinical Diagnostic Rule (Janssens) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic_grade.gout_diagnostic_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic_grade.score IS 'Janssens gout score (0.0-13.0).';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic_grade.risk_band IS 'Gout diagnostic probability band.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic_grade.recommended_action IS 'Recommended diagnostic/treatment action.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN gout_diagnostic_rule.gout_diagnostic_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

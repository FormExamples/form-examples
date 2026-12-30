-- Computed Canadian CT Head Rule grading result.

CREATE TABLE canadian_ct_head_rule.canadian_ct_head_rule_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    canadian_ct_head_rule_id UUID NOT NULL UNIQUE REFERENCES canadian_ct_head_rule.canadian_ct_head_rule(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('no-ct-indicated', 'medium-risk-ct-indicated', 'high-risk-ct-urgent', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_canadian_ct_head_rule_grade_updated_at
    BEFORE UPDATE ON canadian_ct_head_rule.canadian_ct_head_rule_grade
    FOR EACH ROW
    EXECUTE FUNCTION canadian_ct_head_rule.set_updated_at();

COMMENT ON TABLE canadian_ct_head_rule.canadian_ct_head_rule_grade IS 'Computed Canadian CT Head Rule grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade.canadian_ct_head_rule_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade.score IS 'Weighted CT risk score (0-17).';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade.risk_band IS 'CT imaging risk band.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade.recommended_action IS 'Recommended head-injury pathway.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN canadian_ct_head_rule.canadian_ct_head_rule_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

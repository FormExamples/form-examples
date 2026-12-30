-- Audit trail of grading rules that fired during LRINEC Score for Necrotizing Fasciitis computation.

CREATE TABLE lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade_rule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    lrinec_score_grade_id UUID NOT NULL REFERENCES lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade(id) ON DELETE CASCADE,

    rule_id VARCHAR(60) NOT NULL,
    instrument VARCHAR(60) NOT NULL CHECK (instrument IN ('lrinec')),
    points INT NOT NULL DEFAULT 0,
    band VARCHAR(60) NOT NULL DEFAULT '' CHECK (band IN ('low-lrinec-does-not-exclude', 'intermediate-risk-surgical-review', 'high-risk-urgent-debridement', '')),
    category VARCHAR(60) NOT NULL DEFAULT '',
    description VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_lrinec_score_grade_rule_gid ON lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade_rule (lrinec_score_grade_id);

CREATE TRIGGER trg_lrinec_score_grade_rule_updated_at
    BEFORE UPDATE ON lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade_rule
    FOR EACH ROW
    EXECUTE FUNCTION lrinec_score_for_necrotizing_fasciitis.set_updated_at();

COMMENT ON TABLE lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade_rule IS 'Audit trail of every grading rule that fired during LRINEC Score for Necrotizing Fasciitis computation.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade_rule.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade_rule.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade_rule.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade_rule.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade_rule.lrinec_score_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade_rule.rule_id IS 'Stable rule identifier.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade_rule.instrument IS 'Scoring instrument or axis the rule belongs to.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade_rule.points IS 'Points contributed by this rule.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade_rule.band IS 'Stratification band informed by this rule.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade_rule.category IS 'Subject category of the rule.';
COMMENT ON COLUMN lrinec_score_for_necrotizing_fasciitis.lrinec_score_grade_rule.description IS 'Human-readable description of why the rule fired.';

-- Audit trail of grading rules that fired during Morse Fall Scale (Inpatient Fall Risk) computation.

CREATE TABLE morse_fall_scale.morse_fall_scale_grade_rule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    morse_fall_scale_grade_id UUID NOT NULL REFERENCES morse_fall_scale.morse_fall_scale_grade(id) ON DELETE CASCADE,

    rule_id VARCHAR(60) NOT NULL,
    instrument VARCHAR(60) NOT NULL CHECK (instrument IN ('morse-fall-scale')),
    points INT NOT NULL DEFAULT 0,
    band VARCHAR(60) NOT NULL DEFAULT '' CHECK (band IN ('low-fall-risk', 'moderate-fall-risk', 'high-fall-risk', '')),
    category VARCHAR(60) NOT NULL DEFAULT '',
    description VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_morse_fall_scale_grade_rule_gid ON morse_fall_scale.morse_fall_scale_grade_rule (morse_fall_scale_grade_id);

CREATE TRIGGER trg_morse_fall_scale_grade_rule_updated_at
    BEFORE UPDATE ON morse_fall_scale.morse_fall_scale_grade_rule
    FOR EACH ROW
    EXECUTE FUNCTION morse_fall_scale.set_updated_at();

COMMENT ON TABLE morse_fall_scale.morse_fall_scale_grade_rule IS 'Audit trail of every grading rule that fired during Morse Fall Scale (Inpatient Fall Risk) computation.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_rule.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_rule.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_rule.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_rule.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_rule.morse_fall_scale_grade_id IS 'Foreign key to the parent grade.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_rule.rule_id IS 'Stable rule identifier.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_rule.instrument IS 'Scoring instrument or axis the rule belongs to.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_rule.points IS 'Points contributed by this rule.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_rule.band IS 'Stratification band informed by this rule.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_rule.category IS 'Subject category of the rule.';
COMMENT ON COLUMN morse_fall_scale.morse_fall_scale_grade_rule.description IS 'Human-readable description of why the rule fired.';

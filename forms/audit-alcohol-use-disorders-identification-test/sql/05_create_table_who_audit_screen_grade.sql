-- Computed WHO AUDIT — Alcohol Use Disorders Identification Test grading result.

CREATE TABLE audit_alcohol_use_disorders_identification_test.who_audit_screen_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    who_audit_screen_id UUID NOT NULL UNIQUE REFERENCES audit_alcohol_use_disorders_identification_test.who_audit_screen(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-risk-drinking', 'increasing-risk-hazardous', 'higher-risk-harmful', 'possible-alcohol-dependence', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_who_audit_screen_grade_updated_at
    BEFORE UPDATE ON audit_alcohol_use_disorders_identification_test.who_audit_screen_grade
    FOR EACH ROW
    EXECUTE FUNCTION audit_alcohol_use_disorders_identification_test.set_updated_at();

COMMENT ON TABLE audit_alcohol_use_disorders_identification_test.who_audit_screen_grade IS 'Computed WHO AUDIT — Alcohol Use Disorders Identification Test grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen_grade.who_audit_screen_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen_grade.score IS 'Total WHO AUDIT score (0-40).';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen_grade.risk_band IS 'WHO AUDIT alcohol risk zone.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen_grade.recommended_action IS 'Recommended WHO AUDIT intervention.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN audit_alcohol_use_disorders_identification_test.who_audit_screen_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

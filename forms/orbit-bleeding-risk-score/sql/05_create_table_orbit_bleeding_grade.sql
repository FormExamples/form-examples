-- Computed ORBIT-AF Bleeding Risk Score grading result.

CREATE TABLE orbit_bleeding_risk_score.orbit_bleeding_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    orbit_bleeding_id UUID NOT NULL UNIQUE REFERENCES orbit_bleeding_risk_score.orbit_bleeding(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-bleeding-risk', 'medium-bleeding-risk', 'high-bleeding-risk', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_orbit_bleeding_grade_updated_at
    BEFORE UPDATE ON orbit_bleeding_risk_score.orbit_bleeding_grade
    FOR EACH ROW
    EXECUTE FUNCTION orbit_bleeding_risk_score.set_updated_at();

COMMENT ON TABLE orbit_bleeding_risk_score.orbit_bleeding_grade IS 'Computed ORBIT-AF Bleeding Risk Score grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding_grade.orbit_bleeding_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding_grade.score IS 'ORBIT bleeding score (0-7).';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding_grade.risk_band IS 'ORBIT bleeding-risk band.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding_grade.recommended_action IS 'Recommended anticoagulation safety action.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN orbit_bleeding_risk_score.orbit_bleeding_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

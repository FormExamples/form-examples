-- Computed Richmond Agitation-Sedation Scale (RASS) grading result.

CREATE TABLE richmond_agitation_sedation_scale.rass_assessment_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    rass_assessment_id UUID NOT NULL UNIQUE REFERENCES richmond_agitation_sedation_scale.rass_assessment(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('target-alert-or-light-sedation', 'restless', 'moderate-to-deep-sedation', 'agitated-or-combative', 'unarousable', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_rass_assessment_grade_updated_at
    BEFORE UPDATE ON richmond_agitation_sedation_scale.rass_assessment_grade
    FOR EACH ROW
    EXECUTE FUNCTION richmond_agitation_sedation_scale.set_updated_at();

COMMENT ON TABLE richmond_agitation_sedation_scale.rass_assessment_grade IS 'Computed Richmond Agitation-Sedation Scale (RASS) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment_grade.rass_assessment_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment_grade.score IS 'Numeric RASS score (-5 to +4).';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment_grade.risk_band IS 'RASS clinical sedation band.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment_grade.recommended_action IS 'Recommended critical-care sedation action.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN richmond_agitation_sedation_scale.rass_assessment_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

-- Computed Critical-Care Pain Observation Tool (CPOT) grading result.

CREATE TABLE critical_care_pain_observation_tool.cpot_pain_tool_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    cpot_pain_tool_id UUID NOT NULL UNIQUE REFERENCES critical_care_pain_observation_tool.cpot_pain_tool(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('no-significant-pain', 'significant-pain', 'severe-pain', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_cpot_pain_tool_grade_updated_at
    BEFORE UPDATE ON critical_care_pain_observation_tool.cpot_pain_tool_grade
    FOR EACH ROW
    EXECUTE FUNCTION critical_care_pain_observation_tool.set_updated_at();

COMMENT ON TABLE critical_care_pain_observation_tool.cpot_pain_tool_grade IS 'Computed Critical-Care Pain Observation Tool (CPOT) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool_grade.cpot_pain_tool_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool_grade.score IS 'Total CPOT score (0-8).';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool_grade.risk_band IS 'ICU pain severity band.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool_grade.recommended_action IS 'Recommended analgosedation action.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN critical_care_pain_observation_tool.cpot_pain_tool_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

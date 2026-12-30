-- Computed 2023 Duke-ISCVID Criteria for Infective Endocarditis grading result.

CREATE TABLE duke_criteria_for_infective_endocarditis.duke_ie_criteria_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    duke_ie_criteria_id UUID NOT NULL UNIQUE REFERENCES duke_criteria_for_infective_endocarditis.duke_ie_criteria(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('not-meeting-criteria', 'possible-endocarditis', 'definite-endocarditis', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_duke_ie_criteria_grade_updated_at
    BEFORE UPDATE ON duke_criteria_for_infective_endocarditis.duke_ie_criteria_grade
    FOR EACH ROW
    EXECUTE FUNCTION duke_criteria_for_infective_endocarditis.set_updated_at();

COMMENT ON TABLE duke_criteria_for_infective_endocarditis.duke_ie_criteria_grade IS 'Computed 2023 Duke-ISCVID Criteria for Infective Endocarditis grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria_grade.duke_ie_criteria_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria_grade.score IS 'Total major + minor criteria met (0-7).';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria_grade.risk_band IS '2023 Duke-ISCVID classification.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria_grade.recommended_action IS 'Recommended endocarditis workup/therapy.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

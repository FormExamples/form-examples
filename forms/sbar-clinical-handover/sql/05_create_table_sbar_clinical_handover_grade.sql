-- Computed SBAR Clinical Handover & Escalation grading result.

CREATE TABLE sbar_clinical_handover.sbar_clinical_handover_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    sbar_clinical_handover_id UUID NOT NULL UNIQUE REFERENCES sbar_clinical_handover.sbar_clinical_handover(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(25) NOT NULL DEFAULT '' CHECK (risk_band IN ('routine-complete', 'urgent-handover', 'immediate-escalation', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_sbar_clinical_handover_grade_updated_at
    BEFORE UPDATE ON sbar_clinical_handover.sbar_clinical_handover_grade
    FOR EACH ROW
    EXECUTE FUNCTION sbar_clinical_handover.set_updated_at();

COMMENT ON TABLE sbar_clinical_handover.sbar_clinical_handover_grade IS 'Computed SBAR Clinical Handover & Escalation grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover_grade.sbar_clinical_handover_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover_grade.score IS 'Completed SBAR sections (0-4).';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover_grade.risk_band IS 'Handover urgency / completeness band.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover_grade.recommended_action IS 'Recommended handover action.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

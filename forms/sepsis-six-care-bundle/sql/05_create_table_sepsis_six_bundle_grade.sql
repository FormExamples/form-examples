-- Computed Sepsis Six 1-Hour Care Bundle grading result.

CREATE TABLE sepsis_six_care_bundle.sepsis_six_bundle_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    sepsis_six_bundle_id UUID NOT NULL UNIQUE REFERENCES sepsis_six_care_bundle.sepsis_six_bundle(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('bundle-complete', 'bundle-incomplete-urgent', 'bundle-breach-critical', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_sepsis_six_bundle_grade_updated_at
    BEFORE UPDATE ON sepsis_six_care_bundle.sepsis_six_bundle_grade
    FOR EACH ROW
    EXECUTE FUNCTION sepsis_six_care_bundle.set_updated_at();

COMMENT ON TABLE sepsis_six_care_bundle.sepsis_six_bundle_grade IS 'Computed Sepsis Six 1-Hour Care Bundle grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle_grade.sepsis_six_bundle_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle_grade.score IS 'Number of Sepsis Six elements delivered (0-6).';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle_grade.risk_band IS 'Bundle completion status.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle_grade.recommended_action IS 'Recommended escalation action.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN sepsis_six_care_bundle.sepsis_six_bundle_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

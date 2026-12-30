-- Computed Maintenance IV Fluids Calculator (Holliday-Segar 4-2-1 Rule) grading result.

CREATE TABLE maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    holliday_segar_iv_id UUID NOT NULL UNIQUE REFERENCES maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv(id) ON DELETE CASCADE,

    score NUMERIC(6,1),
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('standard-maintenance-rate', 'restricted-maintenance-rate', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_holliday_segar_iv_grade_updated_at
    BEFORE UPDATE ON maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv_grade
    FOR EACH ROW
    EXECUTE FUNCTION maintenance_iv_fluids_holliday_segar_calculator.set_updated_at();

COMMENT ON TABLE maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv_grade IS 'Computed Maintenance IV Fluids Calculator (Holliday-Segar 4-2-1 Rule) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv_grade.holliday_segar_iv_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv_grade.score IS 'Calculated hourly IV maintenance rate (mL/hr).';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv_grade.risk_band IS 'Maintenance fluid regimen band.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv_grade.recommended_action IS 'Recommended IV maintenance fluid guidance.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN maintenance_iv_fluids_holliday_segar_calculator.holliday_segar_iv_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

-- Computed Mean Arterial Pressure (MAP), Pulse Pressure & Shock Index Calculator grading result.

CREATE TABLE mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    map_shock_index_id UUID NOT NULL UNIQUE REFERENCES mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('normal-perfusion', 'hypertensive-elevation', 'haemodynamic-instability-shock', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_map_shock_index_grade_updated_at
    BEFORE UPDATE ON mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index_grade
    FOR EACH ROW
    EXECUTE FUNCTION mean_arterial_pressure_and_pulse_pressure_calculator.set_updated_at();

COMMENT ON TABLE mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index_grade IS 'Computed Mean Arterial Pressure (MAP), Pulse Pressure & Shock Index Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index_grade.map_shock_index_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index_grade.score IS 'Mean Arterial Pressure (mmHg).';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index_grade.risk_band IS 'Haemodynamic status band.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index_grade.recommended_action IS 'Recommended haemodynamic action.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN mean_arterial_pressure_and_pulse_pressure_calculator.map_shock_index_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

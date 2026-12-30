-- Computed Ankle-Brachial Pressure Index (ABPI / ABI) Calculator grading result.

CREATE TABLE ankle_brachial_pressure_index_calculator.abpi_doppler_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    abpi_doppler_id UUID NOT NULL UNIQUE REFERENCES ankle_brachial_pressure_index_calculator.abpi_doppler(id) ON DELETE CASCADE,

    score NUMERIC(5,2),
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('normal-abpi', 'mild-moderate-pad', 'severe-pad-cli', 'non-compressible-calcified', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_abpi_doppler_grade_updated_at
    BEFORE UPDATE ON ankle_brachial_pressure_index_calculator.abpi_doppler_grade
    FOR EACH ROW
    EXECUTE FUNCTION ankle_brachial_pressure_index_calculator.set_updated_at();

COMMENT ON TABLE ankle_brachial_pressure_index_calculator.abpi_doppler_grade IS 'Computed Ankle-Brachial Pressure Index (ABPI / ABI) Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler_grade.abpi_doppler_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler_grade.score IS 'Calculated ABPI ratio.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler_grade.risk_band IS 'Vascular perfusion band.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler_grade.recommended_action IS 'Recommended vascular/compression action.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN ankle_brachial_pressure_index_calculator.abpi_doppler_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

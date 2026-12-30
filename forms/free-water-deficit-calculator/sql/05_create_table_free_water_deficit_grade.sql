-- Computed Free Water Deficit Calculator in Hypernatraemia grading result.

CREATE TABLE free_water_deficit_calculator.free_water_deficit_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    free_water_deficit_id UUID NOT NULL UNIQUE REFERENCES free_water_deficit_calculator.free_water_deficit(id) ON DELETE CASCADE,

    score NUMERIC(6,2),
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('no-free-water-deficit', 'mild-moderate-hypernatraemia', 'severe-hypernatraemia', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_free_water_deficit_grade_updated_at
    BEFORE UPDATE ON free_water_deficit_calculator.free_water_deficit_grade
    FOR EACH ROW
    EXECUTE FUNCTION free_water_deficit_calculator.set_updated_at();

COMMENT ON TABLE free_water_deficit_calculator.free_water_deficit_grade IS 'Computed Free Water Deficit Calculator in Hypernatraemia grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit_grade.free_water_deficit_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit_grade.score IS 'Estimated free water deficit (litres).';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit_grade.risk_band IS 'Hypernatraemia severity band.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit_grade.recommended_action IS 'Recommended correction strategy.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN free_water_deficit_calculator.free_water_deficit_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

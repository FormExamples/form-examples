-- Computed Ganzoni Formula IV Iron Deficit Calculator grading result.

CREATE TABLE ganzoni_iron_deficit_calculator.ganzoni_iron_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    ganzoni_iron_id UUID NOT NULL UNIQUE REFERENCES ganzoni_iron_deficit_calculator.ganzoni_iron(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('stores-repletion-only', 'single-infusion-iv-iron', 'multi-dose-iv-iron', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_ganzoni_iron_grade_updated_at
    BEFORE UPDATE ON ganzoni_iron_deficit_calculator.ganzoni_iron_grade
    FOR EACH ROW
    EXECUTE FUNCTION ganzoni_iron_deficit_calculator.set_updated_at();

COMMENT ON TABLE ganzoni_iron_deficit_calculator.ganzoni_iron_grade IS 'Computed Ganzoni Formula IV Iron Deficit Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron_grade.ganzoni_iron_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron_grade.score IS 'Total elemental iron deficit (mg).';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron_grade.risk_band IS 'IV iron dosing band.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron_grade.recommended_action IS 'Recommended IV iron dosing plan.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN ganzoni_iron_deficit_calculator.ganzoni_iron_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

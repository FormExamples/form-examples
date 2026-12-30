-- Computed IV Infusion Pump Rate (mL/hr) & mcg/kg/min Calculator grading result.

CREATE TABLE iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    iv_infusion_rate_id UUID NOT NULL UNIQUE REFERENCES iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate(id) ON DELETE CASCADE,

    score NUMERIC(10,2),
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('standard-infusion-rate', 'high-alert-double-check-required', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_iv_infusion_rate_grade_updated_at
    BEFORE UPDATE ON iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate_grade
    FOR EACH ROW
    EXECUTE FUNCTION iv_infusion_drip_rate_and_mcg_kg_min_calculator.set_updated_at();

COMMENT ON TABLE iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate_grade IS 'Computed IV Infusion Pump Rate (mL/hr) & mcg/kg/min Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate_grade.iv_infusion_rate_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate_grade.score IS 'Calculated infusion pump rate (mL/hr).';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate_grade.risk_band IS 'Infusion safety band.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate_grade.recommended_action IS 'Recommended pump programming safety action.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN iv_infusion_drip_rate_and_mcg_kg_min_calculator.iv_infusion_rate_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

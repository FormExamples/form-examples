-- Computed Corrected Phenytoin Calculator (Winter-Tozer / Sheiner-Tozer) grading result.

CREATE TABLE corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    corrected_phenytoin_id UUID NOT NULL UNIQUE REFERENCES corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin(id) ON DELETE CASCADE,

    score NUMERIC(11,6),
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('subtherapeutic-phenytoin', 'therapeutic-phenytoin', 'toxic-phenytoin', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_corrected_phenytoin_grade_updated_at
    BEFORE UPDATE ON corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin_grade
    FOR EACH ROW
    EXECUTE FUNCTION corrected_phenytoin_winter_tozer_calculator.set_updated_at();

COMMENT ON TABLE corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin_grade IS 'Computed Corrected Phenytoin Calculator (Winter-Tozer / Sheiner-Tozer) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin_grade.corrected_phenytoin_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin_grade.score IS 'Corrected serum phenytoin (mg/L).';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin_grade.risk_band IS 'Phenytoin therapeutic band.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin_grade.recommended_action IS 'Recommended TDM action.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN corrected_phenytoin_winter_tozer_calculator.corrected_phenytoin_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

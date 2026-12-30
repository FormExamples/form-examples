-- Computed Newborn Postnatal Weight-Loss Percentage Calculator grading result.

CREATE TABLE neonate_weight_loss_percentage_calculator.neonate_wt_loss_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    neonate_wt_loss_id UUID NOT NULL UNIQUE REFERENCES neonate_weight_loss_percentage_calculator.neonate_wt_loss(id) ON DELETE CASCADE,

    score NUMERIC(5,1),
    risk_band VARCHAR(40) NOT NULL DEFAULT '' CHECK (risk_band IN ('expected-physiological-range', 'borderline-feeding-review-7-to-9-9', 'significant-weight-loss-10-to-11-9', 'critical-weight-loss-12-plus', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_neonate_wt_loss_grade_updated_at
    BEFORE UPDATE ON neonate_weight_loss_percentage_calculator.neonate_wt_loss_grade
    FOR EACH ROW
    EXECUTE FUNCTION neonate_weight_loss_percentage_calculator.set_updated_at();

COMMENT ON TABLE neonate_weight_loss_percentage_calculator.neonate_wt_loss_grade IS 'Computed Newborn Postnatal Weight-Loss Percentage Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss_grade.neonate_wt_loss_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss_grade.score IS 'Percentage weight loss from birth weight (%).';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss_grade.risk_band IS 'NICE NG75 neonatal weight-loss band.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss_grade.recommended_action IS 'Recommended neonatal feeding/medical action.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN neonate_weight_loss_percentage_calculator.neonate_wt_loss_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

-- Computed Estimated Due Date (Naegele's Rule) & Gestational Age Calculator grading result.

CREATE TABLE estimated_due_date_and_gestational_age_calculator.edd_gestation_calc_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    edd_gestation_calc_id UUID NOT NULL UNIQUE REFERENCES estimated_due_date_and_gestational_age_calculator.edd_gestation_calc(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('first-trimester', 'second-trimester', 'third-trimester', 'term-pregnancy', 'post-term-induction-review', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_edd_gestation_calc_grade_updated_at
    BEFORE UPDATE ON estimated_due_date_and_gestational_age_calculator.edd_gestation_calc_grade
    FOR EACH ROW
    EXECUTE FUNCTION estimated_due_date_and_gestational_age_calculator.set_updated_at();

COMMENT ON TABLE estimated_due_date_and_gestational_age_calculator.edd_gestation_calc_grade IS 'Computed Estimated Due Date (Naegele''s Rule) & Gestational Age Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc_grade.edd_gestation_calc_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc_grade.score IS 'Completed gestational age in whole weeks.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc_grade.risk_band IS 'Pregnancy trimester / post-term band.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc_grade.recommended_action IS 'Recommended gestational milestone action.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN estimated_due_date_and_gestational_age_calculator.edd_gestation_calc_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

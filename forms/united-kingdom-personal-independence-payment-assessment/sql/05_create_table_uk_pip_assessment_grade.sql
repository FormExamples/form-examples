-- Computed United Kingdom Personal Independence Payment (PIP2) Assessment grading result.

CREATE TABLE united_kingdom_personal_independence_payment_assessment.uk_pip_assessment_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    uk_pip_assessment_id UUID NOT NULL UNIQUE REFERENCES united_kingdom_personal_independence_payment_assessment.uk_pip_assessment(id) ON DELETE CASCADE,

    score INTEGER,
    daily_living_points INTEGER NOT NULL DEFAULT 0,
    mobility_points INTEGER NOT NULL DEFAULT 0,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('below-award-threshold', 'standard-award-indicated', 'enhanced-award-indicated', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_uk_pip_assessment_grade_updated_at
    BEFORE UPDATE ON united_kingdom_personal_independence_payment_assessment.uk_pip_assessment_grade
    FOR EACH ROW
    EXECUTE FUNCTION united_kingdom_personal_independence_payment_assessment.set_updated_at();

COMMENT ON TABLE united_kingdom_personal_independence_payment_assessment.uk_pip_assessment_grade IS 'Computed United Kingdom Personal Independence Payment (PIP2) Assessment grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment_grade.uk_pip_assessment_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment_grade.score IS 'Combined Daily Living + Mobility descriptor points.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment_grade.daily_living_points IS 'Daily Living component total points.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment_grade.mobility_points IS 'Mobility component total points.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment_grade.risk_band IS 'Indicated PIP award tier.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment_grade.recommended_action IS 'Summary of component thresholds.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN united_kingdom_personal_independence_payment_assessment.uk_pip_assessment_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

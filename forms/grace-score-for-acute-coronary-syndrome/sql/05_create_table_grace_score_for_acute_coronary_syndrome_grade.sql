-- Computed GRACE grading result. Stores the weighted point total, the
-- in-hospital mortality risk band, the overall risk category (the same
-- band), and the derived invasive-strategy recommendation. The six-month
-- band is always empty.
CREATE TABLE grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    grace_score_for_acute_coronary_syndrome_id UUID NOT NULL UNIQUE
        REFERENCES grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome(id) ON DELETE CASCADE,

    grace_score INT,
    in_hospital_risk_band VARCHAR(15) NOT NULL DEFAULT ''
        CHECK (in_hospital_risk_band IN ('low', 'intermediate', 'high', '')),
    six_month_risk_band VARCHAR(15) NOT NULL DEFAULT ''
        CHECK (six_month_risk_band IN ('low', 'intermediate', 'high', '')),
    overall_band VARCHAR(15) NOT NULL DEFAULT ''
        CHECK (overall_band IN ('low', 'intermediate', 'high', '')),
    invasive_strategy TEXT NOT NULL DEFAULT '',

    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trigger_grace_score_for_acute_coronary_syndrome_grade_updated_at
    BEFORE UPDATE ON grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome_grade
    FOR EACH ROW
    EXECUTE FUNCTION grace_score_for_acute_coronary_syndrome.set_updated_at();

COMMENT ON TABLE grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome_grade IS
    'Computed GRACE grading result: weighted point total, in-hospital and 6-month mortality risk bands, overall risk category (max-band rule), and the derived invasive-strategy recommendation.';
COMMENT ON COLUMN grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome_grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome_grade.created_at IS
    'Timestamp when the row was created.';
COMMENT ON COLUMN grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome_grade.updated_at IS
    'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome_grade.deleted_at IS
    'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome_grade.grace_score_for_acute_coronary_syndrome_id IS
    'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome_grade.grace_score IS
    'Weighted GRACE point total summed across the eight variable contributions.';
COMMENT ON COLUMN grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome_grade.in_hospital_risk_band IS
    'In-hospital mortality band: low (<=108), intermediate (109-140), or high (>140).';
COMMENT ON COLUMN grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome_grade.six_month_risk_band IS
    'Always empty: the engine gives no six-month band, because its limits (88 and 118) belong to the separate GRACE discharge-to-six-months model.';
COMMENT ON COLUMN grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome_grade.overall_band IS
    'Overall risk category, the same as the in-hospital band: low, intermediate, or high. Empty while an answer it needs is missing.';
COMMENT ON COLUMN grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome_grade.invasive_strategy IS
    'Derived invasive-strategy recommendation keyed on the overall risk category (e.g. early angiography within 24 h for high risk).';
COMMENT ON COLUMN grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome_grade.graded_at IS
    'Timestamp when the engine last computed the grade.';

COMMENT ON COLUMN grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome_grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN grace_score_for_acute_coronary_syndrome.grace_score_for_acute_coronary_syndrome_grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

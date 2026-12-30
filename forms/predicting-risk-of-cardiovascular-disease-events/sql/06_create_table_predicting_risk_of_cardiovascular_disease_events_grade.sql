CREATE TABLE predicting_risk_of_cardiovascular_disease_events.grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    -- 1:1 relationship with assessment
    assessment_id               UUID NOT NULL UNIQUE REFERENCES predicting_risk_of_cardiovascular_disease_events.assessment(id) ON DELETE CASCADE,
    -- Risk category determined by 10-year risk percentage
    risk_category               TEXT NOT NULL DEFAULT ''
                                CHECK (risk_category IN ('low', 'borderline', 'intermediate', 'high', '')),
    -- Computed risk estimates
    ten_year_risk_percent       NUMERIC(4,1) CHECK (ten_year_risk_percent >= 0 AND ten_year_risk_percent <= 95),
    thirty_year_risk_percent    NUMERIC(4,1) CHECK (thirty_year_risk_percent >= 0 AND thirty_year_risk_percent <= 95),
    -- Clinician override: when clinical judgement differs from computed category
    risk_category_override      TEXT CHECK (risk_category_override IS NULL OR risk_category_override IN ('low', 'borderline', 'intermediate', 'high')),
    override_reason             TEXT NOT NULL DEFAULT ''
                                CHECK (risk_category_override IS NULL OR override_reason != ''),
    -- Timestamp of when the grading engine ran
    graded_at                   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- Auto-update updated_at on every row change
CREATE TRIGGER trigger_grade_updated_at
    BEFORE UPDATE ON predicting_risk_of_cardiovascular_disease_events.grade
    FOR EACH ROW EXECUTE FUNCTION predicting_risk_of_cardiovascular_disease_events.set_updated_at();

COMMENT ON TABLE predicting_risk_of_cardiovascular_disease_events.grade IS
    '1:1 with assessment. Stores computed PREVENT risk category, 10-year and 30-year risk percentages, and optional clinician override.';
COMMENT ON COLUMN predicting_risk_of_cardiovascular_disease_events.grade.assessment_id IS
    'FK to assessment (UNIQUE = 1:1 relationship).';
COMMENT ON COLUMN predicting_risk_of_cardiovascular_disease_events.grade.risk_category IS
    'Computed risk category: low (<5%), borderline (5-7.4%), intermediate (7.5-19.9%), or high (>=20%). Empty while an answer it needs is missing.';
COMMENT ON COLUMN predicting_risk_of_cardiovascular_disease_events.grade.ten_year_risk_percent IS
    'Estimated 10-year CVD risk percentage (0.0-95.0). Null while an answer it needs is missing.';
COMMENT ON COLUMN predicting_risk_of_cardiovascular_disease_events.grade.thirty_year_risk_percent IS
    'Estimated 30-year CVD risk percentage (0.0-95.0). Calculated as 10-year risk * 2.5, capped at 95%. Null while an answer it needs is missing.';
COMMENT ON COLUMN predicting_risk_of_cardiovascular_disease_events.grade.risk_category_override IS
    'Clinician-assigned risk category override. NULL means no override.';
COMMENT ON COLUMN predicting_risk_of_cardiovascular_disease_events.grade.override_reason IS
    'Free-text justification for overriding the computed risk category. Required when override is set.';
COMMENT ON COLUMN predicting_risk_of_cardiovascular_disease_events.grade.graded_at IS
    'Timestamp when the grading engine produced this result.';
COMMENT ON COLUMN predicting_risk_of_cardiovascular_disease_events.grade.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN predicting_risk_of_cardiovascular_disease_events.grade.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN predicting_risk_of_cardiovascular_disease_events.grade.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN predicting_risk_of_cardiovascular_disease_events.grade.deleted_at IS
    'Timestamp when this row was deleted.';

COMMENT ON COLUMN predicting_risk_of_cardiovascular_disease_events.grade.provisional IS
    'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN predicting_risk_of_cardiovascular_disease_events.grade.missing_items IS
    'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

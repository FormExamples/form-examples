-- Computed Charlson Comorbidity Index (Age-Adjusted CCI) grading result.

CREATE TABLE charlson_comorbidity_index.charlson_cci_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    charlson_cci_id UUID NOT NULL UNIQUE REFERENCES charlson_comorbidity_index.charlson_cci(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('no-comorbidity', 'mild-comorbidity', 'moderate-high-comorbidity', 'very-high-comorbidity', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_charlson_cci_grade_updated_at
    BEFORE UPDATE ON charlson_comorbidity_index.charlson_cci_grade
    FOR EACH ROW
    EXECUTE FUNCTION charlson_comorbidity_index.set_updated_at();

COMMENT ON TABLE charlson_comorbidity_index.charlson_cci_grade IS 'Computed Charlson Comorbidity Index (Age-Adjusted CCI) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci_grade.charlson_cci_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci_grade.score IS 'Age-adjusted Charlson Comorbidity Index.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci_grade.risk_band IS 'Comorbidity burden band.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci_grade.recommended_action IS 'Recommended comorbidity management plan.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN charlson_comorbidity_index.charlson_cci_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

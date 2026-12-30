-- Computed Smoking Pack-Years & Lung Cancer Screening Eligibility Calculator grading result.

CREATE TABLE pack_years_smoking_and_lung_screening_calculator.pack_years_lung_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    pack_years_lung_id UUID NOT NULL UNIQUE REFERENCES pack_years_smoking_and_lung_screening_calculator.pack_years_lung(id) ON DELETE CASCADE,

    score NUMERIC(6,1),
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('low-or-no-exposure', 'moderate-heavy-exposure', 'ldct-screening-eligible', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_pack_years_lung_grade_updated_at
    BEFORE UPDATE ON pack_years_smoking_and_lung_screening_calculator.pack_years_lung_grade
    FOR EACH ROW
    EXECUTE FUNCTION pack_years_smoking_and_lung_screening_calculator.set_updated_at();

COMMENT ON TABLE pack_years_smoking_and_lung_screening_calculator.pack_years_lung_grade IS 'Computed Smoking Pack-Years & Lung Cancer Screening Eligibility Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung_grade.pack_years_lung_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung_grade.score IS 'Cumulative pack-years.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung_grade.risk_band IS 'Tobacco exposure / LDCT eligibility band.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung_grade.recommended_action IS 'Recommended screening/cessation action.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN pack_years_smoking_and_lung_screening_calculator.pack_years_lung_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

-- Computed Maddrey's Discriminant Function for Alcoholic Hepatitis grading result.

CREATE TABLE maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    maddrey_mdf_id UUID NOT NULL UNIQUE REFERENCES maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf(id) ON DELETE CASCADE,

    score NUMERIC(7,1),
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('non-severe-alcoholic-hepatitis', 'severe-alcoholic-hepatitis', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_maddrey_mdf_grade_updated_at
    BEFORE UPDATE ON maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf_grade
    FOR EACH ROW
    EXECUTE FUNCTION maddrey_discriminant_function_for_alcoholic_hepatitis.set_updated_at();

COMMENT ON TABLE maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf_grade IS 'Computed Maddrey''s Discriminant Function for Alcoholic Hepatitis grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf_grade.maddrey_mdf_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf_grade.score IS 'Maddrey''s Discriminant Function (mDF).';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf_grade.risk_band IS 'Alcoholic hepatitis severity band.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf_grade.recommended_action IS 'Recommended alcoholic hepatitis management.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN maddrey_discriminant_function_for_alcoholic_hepatitis.maddrey_mdf_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

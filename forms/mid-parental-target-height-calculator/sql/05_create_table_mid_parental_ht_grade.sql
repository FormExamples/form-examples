-- Computed Mid-Parental Target Height Calculator (Tanner Formula) grading result.

CREATE TABLE mid_parental_target_height_calculator.mid_parental_ht_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    mid_parental_ht_id UUID NOT NULL UNIQUE REFERENCES mid_parental_target_height_calculator.mid_parental_ht(id) ON DELETE CASCADE,

    score NUMERIC(5,1),
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('standard-genetic-target-range', 'extreme-familial-target-range', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_mid_parental_ht_grade_updated_at
    BEFORE UPDATE ON mid_parental_target_height_calculator.mid_parental_ht_grade
    FOR EACH ROW
    EXECUTE FUNCTION mid_parental_target_height_calculator.set_updated_at();

COMMENT ON TABLE mid_parental_target_height_calculator.mid_parental_ht_grade IS 'Computed Mid-Parental Target Height Calculator (Tanner Formula) grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht_grade.mid_parental_ht_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht_grade.score IS 'Tanner mid-parental target height (cm).';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht_grade.risk_band IS 'Familial target height band.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht_grade.recommended_action IS 'Recommended growth chart follow-up.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN mid_parental_target_height_calculator.mid_parental_ht_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

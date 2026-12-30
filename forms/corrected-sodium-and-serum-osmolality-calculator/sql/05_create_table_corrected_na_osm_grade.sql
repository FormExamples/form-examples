-- Computed Corrected Sodium & Serum Osmolality Calculator grading result.

CREATE TABLE corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    corrected_na_osm_id UUID NOT NULL UNIQUE REFERENCES corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm(id) ON DELETE CASCADE,

    score NUMERIC(6,1),
    risk_band VARCHAR(40) NOT NULL DEFAULT '' CHECK (risk_band IN ('normal-electrolytes-and-osmolality', 'abnormal-sodium-or-osmolality', 'critical-dysnatraemia-or-osmolar-gap', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_corrected_na_osm_grade_updated_at
    BEFORE UPDATE ON corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm_grade
    FOR EACH ROW
    EXECUTE FUNCTION corrected_sodium_and_serum_osmolality_calculator.set_updated_at();

COMMENT ON TABLE corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm_grade IS 'Computed Corrected Sodium & Serum Osmolality Calculator grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm_grade.corrected_na_osm_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm_grade.score IS 'Katz corrected serum sodium (mmol/L).';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm_grade.risk_band IS 'Electrolyte and osmolality risk band.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm_grade.recommended_action IS 'Recommended clinical management.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN corrected_sodium_and_serum_osmolality_calculator.corrected_na_osm_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

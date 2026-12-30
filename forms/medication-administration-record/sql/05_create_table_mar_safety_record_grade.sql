-- Computed Inpatient Medication Administration Record (MAR) Safety Check grading result.

CREATE TABLE medication_administration_record.mar_safety_record_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    mar_safety_record_id UUID NOT NULL UNIQUE REFERENCES medication_administration_record.mar_safety_record(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('safe-administration-complete', 'safety-check-gap-hold', 'critical-medication-safety-stop', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_mar_safety_record_grade_updated_at
    BEFORE UPDATE ON medication_administration_record.mar_safety_record_grade
    FOR EACH ROW
    EXECUTE FUNCTION medication_administration_record.set_updated_at();

COMMENT ON TABLE medication_administration_record.mar_safety_record_grade IS 'Computed Inpatient Medication Administration Record (MAR) Safety Check grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record_grade.mar_safety_record_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN medication_administration_record.mar_safety_record_grade.score IS 'MAR safety checks passed (0-4).';
COMMENT ON COLUMN medication_administration_record.mar_safety_record_grade.risk_band IS 'MAR safety outcome band.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record_grade.recommended_action IS 'Recommended medication safety action.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN medication_administration_record.mar_safety_record_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

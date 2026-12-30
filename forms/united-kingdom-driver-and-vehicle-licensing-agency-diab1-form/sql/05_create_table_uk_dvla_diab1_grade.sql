-- Computed UK DVLA DIAB1 Form — Diabetes Medical Fitness to Drive grading result.

CREATE TABLE united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    uk_dvla_diab1_id UUID NOT NULL UNIQUE REFERENCES united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(30) NOT NULL DEFAULT '' CHECK (risk_band IN ('meets-dvla-standards', 'notify-dvla-medical-review', 'must-not-drive-notify-dvla', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_uk_dvla_diab1_grade_updated_at
    BEFORE UPDATE ON united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1_grade
    FOR EACH ROW
    EXECUTE FUNCTION united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.set_updated_at();

COMMENT ON TABLE united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1_grade IS 'Computed UK DVLA DIAB1 Form — Diabetes Medical Fitness to Drive grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1_grade.uk_dvla_diab1_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1_grade.score IS 'DVLA diabetes risk score (0-14).';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1_grade.risk_band IS 'DVLA medical fitness outcome.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1_grade.recommended_action IS 'Recommended DVLA statutory advice.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_diab1_form.uk_dvla_diab1_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

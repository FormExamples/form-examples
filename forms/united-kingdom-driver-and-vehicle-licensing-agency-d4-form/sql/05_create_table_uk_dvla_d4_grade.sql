-- Computed UK DVLA D4 Form — Group 2 (Lorry/Bus) Medical Examination grading result.

CREATE TABLE united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    uk_dvla_d4_id UUID NOT NULL UNIQUE REFERENCES united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('meets-group2-d4-standards', 'dvla-assessment-required', 'refer-dvla-do-not-drive-group2', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_uk_dvla_d4_grade_updated_at
    BEFORE UPDATE ON united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4_grade
    FOR EACH ROW
    EXECUTE FUNCTION united_kingdom_driver_and_vehicle_licensing_agency_d4_form.set_updated_at();

COMMENT ON TABLE united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4_grade IS 'Computed UK DVLA D4 Form — Group 2 (Lorry/Bus) Medical Examination grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4_grade.uk_dvla_d4_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4_grade.score IS 'Weighted D4 disqualifier score (0 = meets standards).';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4_grade.risk_band IS 'Group 2 medical fitness outcome.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4_grade.recommended_action IS 'Recommended DVLA licensing action.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN united_kingdom_driver_and_vehicle_licensing_agency_d4_form.uk_dvla_d4_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

-- Computed US CDC/FDA VAERS Vaccine Adverse Event Report grading result.

CREATE TABLE united_states_vaers_vaccine_adverse_event_report.us_vaers_report_grade (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    us_vaers_report_id UUID NOT NULL UNIQUE REFERENCES united_states_vaers_vaccine_adverse_event_report.us_vaers_report(id) ON DELETE CASCADE,

    score INTEGER,
    risk_band VARCHAR(35) NOT NULL DEFAULT '' CHECK (risk_band IN ('non-serious-local-reaction', 'standard-vaers-report', 'mandatory-urgent-vaers-report', '')),
    recommended_action TEXT NOT NULL DEFAULT '',
    graded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    provisional BOOLEAN NOT NULL DEFAULT FALSE,
    missing_items JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TRIGGER trg_us_vaers_report_grade_updated_at
    BEFORE UPDATE ON united_states_vaers_vaccine_adverse_event_report.us_vaers_report_grade
    FOR EACH ROW
    EXECUTE FUNCTION united_states_vaers_vaccine_adverse_event_report.set_updated_at();

COMMENT ON TABLE united_states_vaers_vaccine_adverse_event_report.us_vaers_report_grade IS 'Computed US CDC/FDA VAERS Vaccine Adverse Event Report grading result. One-to-one with the parent assessment.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report_grade.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report_grade.created_at IS 'Timestamp when the row was created.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report_grade.updated_at IS 'Timestamp when the row was most recently updated.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report_grade.deleted_at IS 'Timestamp when the row was soft-deleted.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report_grade.us_vaers_report_id IS 'Foreign key to the parent assessment (unique, 1:1).';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report_grade.score IS 'VAERS seriousness triage score (0-12).';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report_grade.risk_band IS 'VAERS reporting priority band.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report_grade.recommended_action IS 'Recommended VAERS reporting action.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report_grade.graded_at IS 'Timestamp when the engine last computed the grade.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report_grade.provisional IS 'True when the grade is provisional because one or more scored items are unanswered.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report_grade.missing_items IS 'JSON array of unanswered scored item identifiers or labels when the assessment is incomplete.';

-- Main US CDC/FDA VAERS Vaccine Adverse Event Report record.

CREATE TABLE united_states_vaers_vaccine_adverse_event_report.us_vaers_report (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES united_states_vaers_vaccine_adverse_event_report.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES united_states_vaers_vaccine_adverse_event_report.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('vaccination-clinic', 'emergency', 'primary-care', 'pharmacy', '')),
    life_threatening_or_death VARCHAR(5) NOT NULL DEFAULT '' CHECK (life_threatening_or_death IN ('yes', 'no', '')),
    hospitalization_or_disability VARCHAR(5) NOT NULL DEFAULT '' CHECK (hospitalization_or_disability IN ('yes', 'no', '')),
    er_or_doctor_visit VARCHAR(5) NOT NULL DEFAULT '' CHECK (er_or_doctor_visit IN ('yes', 'no', '')),
    reportable_table_event VARCHAR(5) NOT NULL DEFAULT '' CHECK (reportable_table_event IN ('yes', 'no', '')),
    vaccine_lot_recorded VARCHAR(5) NOT NULL DEFAULT '' CHECK (vaccine_lot_recorded IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_us_vaers_report_patient_id ON united_states_vaers_vaccine_adverse_event_report.us_vaers_report (patient_id);
CREATE INDEX idx_us_vaers_report_clinician_id ON united_states_vaers_vaccine_adverse_event_report.us_vaers_report (clinician_id);

CREATE TRIGGER trg_us_vaers_report_updated_at
    BEFORE UPDATE ON united_states_vaers_vaccine_adverse_event_report.us_vaers_report
    FOR EACH ROW
    EXECUTE FUNCTION united_states_vaers_vaccine_adverse_event_report.set_updated_at();

COMMENT ON TABLE united_states_vaers_vaccine_adverse_event_report.us_vaers_report IS 'US CDC/FDA VAERS vaccine adverse event reporting record.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report.life_threatening_or_death IS 'Life-threatening reaction or death.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report.hospitalization_or_disability IS 'Hospitalization or permanent disability.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report.er_or_doctor_visit IS 'Required ED or urgent visit.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report.reportable_table_event IS 'Event in the VAERS Table of Reportable Events, or a package-insert contraindication to further doses.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report.vaccine_lot_recorded IS 'Vaccine lot traceability recorded.';
COMMENT ON COLUMN united_states_vaers_vaccine_adverse_event_report.us_vaers_report.clinical_notes IS 'VAERS event narrative & lot details.';

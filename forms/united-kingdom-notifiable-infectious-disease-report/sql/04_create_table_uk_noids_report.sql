-- Main UK Notifiable Infectious Disease Report (UKHSA NOIDS) record.

CREATE TABLE united_kingdom_notifiable_infectious_disease_report.uk_noids_report (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES united_kingdom_notifiable_infectious_disease_report.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES united_kingdom_notifiable_infectious_disease_report.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('emergency', 'primary-care', 'infectious-diseases', 'paediatrics', '')),
    disease_urgency VARCHAR(20) NOT NULL DEFAULT '' CHECK (disease_urgency IN ('not-notifiable', 'routine-3-day', 'urgent-phone', '')),
    high_risk_setting VARCHAR(5) NOT NULL DEFAULT '' CHECK (high_risk_setting IN ('yes', 'no', '')),
    isolation_implemented VARCHAR(5) NOT NULL DEFAULT '' CHECK (isolation_implemented IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_uk_noids_report_patient_id ON united_kingdom_notifiable_infectious_disease_report.uk_noids_report (patient_id);
CREATE INDEX idx_uk_noids_report_clinician_id ON united_kingdom_notifiable_infectious_disease_report.uk_noids_report (clinician_id);

CREATE TRIGGER trg_uk_noids_report_updated_at
    BEFORE UPDATE ON united_kingdom_notifiable_infectious_disease_report.uk_noids_report
    FOR EACH ROW
    EXECUTE FUNCTION united_kingdom_notifiable_infectious_disease_report.set_updated_at();

COMMENT ON TABLE united_kingdom_notifiable_infectious_disease_report.uk_noids_report IS 'UKHSA NOIDS statutory notifiable infectious disease report record.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report.disease_urgency IS 'UKHSA notifiable disease urgency.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report.high_risk_setting IS 'High-risk transmission setting.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report.isolation_implemented IS 'IPC isolation implemented.';
COMMENT ON COLUMN united_kingdom_notifiable_infectious_disease_report.uk_noids_report.clinical_notes IS 'NOIDS clinical suspicion & exposure details.';

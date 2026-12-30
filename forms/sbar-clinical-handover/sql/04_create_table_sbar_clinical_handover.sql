-- Main SBAR Clinical Handover & Escalation record.

CREATE TABLE sbar_clinical_handover.sbar_clinical_handover (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES sbar_clinical_handover.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES sbar_clinical_handover.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('inpatient-ward', 'emergency-department', 'icu', 'acute-medical-unit', 'maternity', '')),
    situation TEXT NOT NULL DEFAULT '',
    background TEXT NOT NULL DEFAULT '',
    assessment TEXT NOT NULL DEFAULT '',
    recommendation TEXT NOT NULL DEFAULT '',
    urgency_level VARCHAR(25) NOT NULL DEFAULT '' CHECK (urgency_level IN ('routine-shift-handover', 'urgent-within-30m', 'immediate-emergency', '')),
    read_back_confirmed VARCHAR(5) NOT NULL DEFAULT '' CHECK (read_back_confirmed IN ('yes', 'no', '')),
    critical_results_pending VARCHAR(5) NOT NULL DEFAULT '' CHECK (critical_results_pending IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_sbar_clinical_handover_patient_id ON sbar_clinical_handover.sbar_clinical_handover (patient_id);
CREATE INDEX idx_sbar_clinical_handover_clinician_id ON sbar_clinical_handover.sbar_clinical_handover (clinician_id);

CREATE TRIGGER trg_sbar_clinical_handover_updated_at
    BEFORE UPDATE ON sbar_clinical_handover.sbar_clinical_handover
    FOR EACH ROW
    EXECUTE FUNCTION sbar_clinical_handover.set_updated_at();

COMMENT ON TABLE sbar_clinical_handover.sbar_clinical_handover IS 'SBAR structured clinical handover and escalation record.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.situation IS 'SBAR Situation statement.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.background IS 'SBAR Background summary.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.assessment IS 'SBAR Assessment & vitals.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.recommendation IS 'SBAR Recommendation & requested action.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.urgency_level IS 'Handover/escalation urgency.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.read_back_confirmed IS 'Closed-loop read-back confirmed.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.critical_results_pending IS 'Pending critical test results.';
COMMENT ON COLUMN sbar_clinical_handover.sbar_clinical_handover.clinical_notes IS 'Additional handover notes.';

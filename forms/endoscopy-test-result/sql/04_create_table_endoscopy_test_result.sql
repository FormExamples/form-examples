-- Main Endoscopy Test Result record.

CREATE TABLE endoscopy_test_result.endoscopy_test_result (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES endoscopy_test_result.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES endoscopy_test_result.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    originating_request_reference VARCHAR(255) NOT NULL DEFAULT '',
    report_status VARCHAR(15) NOT NULL DEFAULT '' CHECK (report_status IN ('preliminary', 'final', 'amended', 'cancelled', '')),
    performed_date DATE,
    reported_date DATE,
    procedure VARCHAR(25) NOT NULL DEFAULT '' CHECK (procedure IN ('ogd', 'colonoscopy', 'flexible-sigmoidoscopy', 'ercp', 'eus', 'capsule', 'other', '')),
    extent_reached VARCHAR(25) NOT NULL DEFAULT '' CHECK (extent_reached IN ('d2-duodenum', 'caecum', 'terminal-ileum', 'biliary-tree', 'incomplete', '')),
    preparation_quality VARCHAR(15) NOT NULL DEFAULT '' CHECK (preparation_quality IN ('excellent', 'good', 'adequate', 'poor', '')),
    sedation_used BOOLEAN NOT NULL DEFAULT FALSE,
    clinical_history VARCHAR(1000) NOT NULL DEFAULT '',
    mass_or_malignancy BOOLEAN NOT NULL DEFAULT FALSE,
    active_bleeding BOOLEAN NOT NULL DEFAULT FALSE,
    varices_found BOOLEAN NOT NULL DEFAULT FALSE,
    stricture_found BOOLEAN NOT NULL DEFAULT FALSE,
    ulcer_found BOOLEAN NOT NULL DEFAULT FALSE,
    barretts_oesophagus BOOLEAN NOT NULL DEFAULT FALSE,
    polyps_found BOOLEAN NOT NULL DEFAULT FALSE,
    inflammation_found BOOLEAN NOT NULL DEFAULT FALSE,
    biopsy_taken BOOLEAN NOT NULL DEFAULT FALSE,
    complication VARCHAR(15) NOT NULL DEFAULT '' CHECK (complication IN ('none', 'bleeding', 'perforation', 'other', '')),
    findings_narrative VARCHAR(2000) NOT NULL DEFAULT '',
    impression VARCHAR(2000) NOT NULL DEFAULT '',
    reporting_category VARCHAR(50) NOT NULL DEFAULT '',
    recommended_follow_up VARCHAR(1000) NOT NULL DEFAULT '',
    critical_result_communicated BOOLEAN NOT NULL DEFAULT FALSE,
    reported_to VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_endoscopy_test_result_patient_id ON endoscopy_test_result.endoscopy_test_result (patient_id);
CREATE INDEX idx_endoscopy_test_result_clinician_id ON endoscopy_test_result.endoscopy_test_result (clinician_id);

CREATE TRIGGER trg_endoscopy_test_result_updated_at
    BEFORE UPDATE ON endoscopy_test_result.endoscopy_test_result
    FOR EACH ROW
    EXECUTE FUNCTION endoscopy_test_result.set_updated_at();

COMMENT ON TABLE endoscopy_test_result.endoscopy_test_result IS 'Gastrointestinal endoscopy procedure result (report) paired with endoscopy-test-request.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.originating_request_reference IS 'Reference linking back to endoscopy-test-request.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.report_status IS 'Report lifecycle status.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.performed_date IS 'Date endoscopy was performed.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.reported_date IS 'Date report was signed.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.procedure IS 'GI endoscopy modality.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.extent_reached IS 'Most distal or proximal anatomical landmark reached.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.preparation_quality IS 'Mucosal visibility / preparation quality.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.sedation_used IS 'Whether sedation or analgesia was used.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.clinical_history IS 'Clinical history and indication.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.mass_or_malignancy IS 'Suspected malignant mass lesion.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.active_bleeding IS 'Active GI haemorrhage observed.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.varices_found IS 'Oesophageal or gastric varices present.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.stricture_found IS 'Luminal stricture present.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.ulcer_found IS 'Mucosal ulceration present.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.barretts_oesophagus IS 'Barrett oesophagus identified.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.polyps_found IS 'One or more polyps found.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.inflammation_found IS 'Mucosal inflammation identified.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.biopsy_taken IS 'Biopsy or polypectomy performed.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.complication IS 'Procedural complication.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.findings_narrative IS 'Narrative endoscopic findings.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.impression IS 'Endoscopic impression.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.reporting_category IS 'Structured reporting classification label.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.recommended_follow_up IS 'Recommended follow-up plan.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.critical_result_communicated IS 'Whether critical result was communicated.';
COMMENT ON COLUMN endoscopy_test_result.endoscopy_test_result.reported_to IS 'Person informed of critical result.';

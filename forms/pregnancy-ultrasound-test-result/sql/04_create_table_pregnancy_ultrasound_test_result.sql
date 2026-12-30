-- Main Pregnancy Ultrasound Test Result record.

CREATE TABLE pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES pregnancy_ultrasound_test_result.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES pregnancy_ultrasound_test_result.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    originating_request_reference VARCHAR(255) NOT NULL DEFAULT '',
    report_status VARCHAR(15) NOT NULL DEFAULT '' CHECK (report_status IN ('preliminary', 'final', 'amended', 'cancelled', '')),
    performed_date DATE,
    reported_date DATE,
    scan_type VARCHAR(25) NOT NULL DEFAULT '' CHECK (scan_type IN ('viability', 'dating', 'nuchal-translucency', 'anomaly', 'growth', 'doppler', 'cervical-length', 'placental-location', 'other', '')),
    gestation_weeks INTEGER CHECK (gestation_weeks IS NULL OR gestation_weeks BETWEEN 4 AND 44),
    fetal_count INTEGER CHECK (fetal_count IS NULL OR fetal_count BETWEEN 0 AND 6),
    scan_adequacy VARCHAR(20) NOT NULL DEFAULT '' CHECK (scan_adequacy IN ('adequate', 'limited', 'non-diagnostic', '')),
    clinical_history VARCHAR(1000) NOT NULL DEFAULT '',
    ectopic_pregnancy BOOLEAN NOT NULL DEFAULT FALSE,
    absent_cardiac_activity BOOLEAN NOT NULL DEFAULT FALSE,
    vasa_praevia BOOLEAN NOT NULL DEFAULT FALSE,
    absent_reversed_doppler BOOLEAN NOT NULL DEFAULT FALSE,
    placenta_praevia BOOLEAN NOT NULL DEFAULT FALSE,
    fetal_growth_restriction BOOLEAN NOT NULL DEFAULT FALSE,
    structural_anomaly BOOLEAN NOT NULL DEFAULT FALSE,
    oligohydramnios BOOLEAN NOT NULL DEFAULT FALSE,
    shortened_cervix BOOLEAN NOT NULL DEFAULT FALSE,
    breech_presentation BOOLEAN NOT NULL DEFAULT FALSE,
    findings_narrative VARCHAR(2000) NOT NULL DEFAULT '',
    impression VARCHAR(2000) NOT NULL DEFAULT '',
    reporting_category VARCHAR(50) NOT NULL DEFAULT '',
    recommended_follow_up VARCHAR(1000) NOT NULL DEFAULT '',
    critical_result_communicated BOOLEAN NOT NULL DEFAULT FALSE,
    reported_to VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX idx_pregnancy_ultrasound_test_result_patient_id ON pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result (patient_id);
CREATE INDEX idx_pregnancy_ultrasound_test_result_clinician_id ON pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result (clinician_id);

CREATE TRIGGER trg_pregnancy_ultrasound_test_result_updated_at
    BEFORE UPDATE ON pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result
    FOR EACH ROW
    EXECUTE FUNCTION pregnancy_ultrasound_test_result.set_updated_at();

COMMENT ON TABLE pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result IS 'Obstetric ultrasound scan result (report) paired with pregnancy-ultrasound-test-request.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.originating_request_reference IS 'Reference linking back to pregnancy-ultrasound-test-request.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.report_status IS 'Report lifecycle status.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.performed_date IS 'Date scan was performed.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.reported_date IS 'Date report was signed.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.scan_type IS 'Obstetric ultrasound examination type.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.gestation_weeks IS 'Completed gestational weeks.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.fetal_count IS 'Number of fetuses.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.scan_adequacy IS 'Technical adequacy of the ultrasound examination.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.clinical_history IS 'Clinical history and indication.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.ectopic_pregnancy IS 'Suspected ectopic pregnancy.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.absent_cardiac_activity IS 'Absent fetal cardiac activity.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.vasa_praevia IS 'Suspected vasa praevia.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.absent_reversed_doppler IS 'Absent or reversed end-diastolic umbilical Doppler flow.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.placenta_praevia IS 'Low-lying placenta / placenta praevia.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.fetal_growth_restriction IS 'Suspected fetal growth restriction.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.structural_anomaly IS 'Suspected structural fetal anomaly.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.oligohydramnios IS 'Reduced amniotic fluid volume.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.shortened_cervix IS 'Cervical length below 25 mm.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.breech_presentation IS 'Breech or non-cephalic presentation.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.findings_narrative IS 'Detailed ultrasound findings narrative.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.impression IS 'Obstetric ultrasound impression.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.reporting_category IS 'Structured reporting label.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.recommended_follow_up IS 'Recommended antenatal follow-up.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.critical_result_communicated IS 'Whether critical result was communicated.';
COMMENT ON COLUMN pregnancy_ultrasound_test_result.pregnancy_ultrasound_test_result.reported_to IS 'Clinician informed of critical finding.';

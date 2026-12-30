-- Main DAS28-ESR Rheumatoid Arthritis Disease Activity Score record.

CREATE TABLE das28_rheumatoid_arthritis_activity_score.das28_ra_score (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES das28_rheumatoid_arthritis_activity_score.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES das28_rheumatoid_arthritis_activity_score.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('rheumatology', 'early-arthritis', 'primary-care', '')),
    tender_joint_count_28 INTEGER CHECK (tender_joint_count_28 IS NULL OR tender_joint_count_28 BETWEEN 0 AND 28),
    swollen_joint_count_28 INTEGER CHECK (swollen_joint_count_28 IS NULL OR swollen_joint_count_28 BETWEEN 0 AND 28),
    esr_mm_hr INTEGER CHECK (esr_mm_hr IS NULL OR esr_mm_hr BETWEEN 1 AND 200),
    patient_global_vas_mm INTEGER CHECK (patient_global_vas_mm IS NULL OR patient_global_vas_mm BETWEEN 0 AND 100),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_das28_ra_score_patient_id ON das28_rheumatoid_arthritis_activity_score.das28_ra_score (patient_id);
CREATE INDEX idx_das28_ra_score_clinician_id ON das28_rheumatoid_arthritis_activity_score.das28_ra_score (clinician_id);

CREATE TRIGGER trg_das28_ra_score_updated_at
    BEFORE UPDATE ON das28_rheumatoid_arthritis_activity_score.das28_ra_score
    FOR EACH ROW
    EXECUTE FUNCTION das28_rheumatoid_arthritis_activity_score.set_updated_at();

COMMENT ON TABLE das28_rheumatoid_arthritis_activity_score.das28_ra_score IS 'DAS28-ESR rheumatoid arthritis disease activity score record.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score.tender_joint_count_28 IS '28-joint tender count.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score.swollen_joint_count_28 IS '28-joint swollen count.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score.esr_mm_hr IS 'ESR in mm/hr.';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score.patient_global_vas_mm IS 'Patient global health VAS (0-100 mm).';
COMMENT ON COLUMN das28_rheumatoid_arthritis_activity_score.das28_ra_score.clinical_notes IS 'Rheumatology notes.';

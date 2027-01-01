-- Main 2023 Duke-ISCVID Criteria for Infective Endocarditis record.

CREATE TABLE duke_criteria_for_infective_endocarditis.duke_ie_criteria (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES duke_criteria_for_infective_endocarditis.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES duke_criteria_for_infective_endocarditis.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('infectious-diseases', 'cardiology', 'acute-medicine', '')),
    pathologic_criteria VARCHAR(5) NOT NULL DEFAULT '' CHECK (pathologic_criteria IN ('yes', 'no', '')),
    major_microbiology VARCHAR(5) NOT NULL DEFAULT '' CHECK (major_microbiology IN ('yes', 'no', '')),
    major_imaging_or_surgical VARCHAR(5) NOT NULL DEFAULT '' CHECK (major_imaging_or_surgical IN ('yes', 'no', '')),
    minor_predisposition VARCHAR(5) NOT NULL DEFAULT '' CHECK (minor_predisposition IN ('yes', 'no', '')),
    minor_fever VARCHAR(5) NOT NULL DEFAULT '' CHECK (minor_fever IN ('yes', 'no', '')),
    minor_vascular VARCHAR(5) NOT NULL DEFAULT '' CHECK (minor_vascular IN ('yes', 'no', '')),
    minor_immunologic VARCHAR(5) NOT NULL DEFAULT '' CHECK (minor_immunologic IN ('yes', 'no', '')),
    minor_microbiology VARCHAR(5) NOT NULL DEFAULT '' CHECK (minor_microbiology IN ('yes', 'no', '')),
    minor_imaging VARCHAR(5) NOT NULL DEFAULT '' CHECK (minor_imaging IN ('yes', 'no', '')),
    minor_physical_exam VARCHAR(5) NOT NULL DEFAULT '' CHECK (minor_physical_exam IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_duke_ie_criteria_patient_id ON duke_criteria_for_infective_endocarditis.duke_ie_criteria (patient_id);
CREATE INDEX idx_duke_ie_criteria_clinician_id ON duke_criteria_for_infective_endocarditis.duke_ie_criteria (clinician_id);

CREATE TRIGGER trg_duke_ie_criteria_updated_at
    BEFORE UPDATE ON duke_criteria_for_infective_endocarditis.duke_ie_criteria
    FOR EACH ROW
    EXECUTE FUNCTION duke_criteria_for_infective_endocarditis.set_updated_at();

COMMENT ON TABLE duke_criteria_for_infective_endocarditis.duke_ie_criteria IS '2023 Duke-ISCVID infective endocarditis diagnostic criteria record.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.pathologic_criteria IS 'Pathologic IE criteria met.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.major_microbiology IS 'Major microbiologic criterion met.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.major_imaging_or_surgical IS 'Major imaging or surgical criterion met.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.minor_predisposition IS 'Minor predisposition criterion met.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.minor_fever IS 'Minor fever criterion met.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.minor_vascular IS 'Minor vascular phenomena criterion met.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.minor_immunologic IS 'Minor immunologic phenomena criterion met.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.minor_microbiology IS 'Minor microbiologic criterion met.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.minor_imaging IS 'Minor imaging criterion met.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.minor_physical_exam IS 'Minor physical examination criterion met.';
COMMENT ON COLUMN duke_criteria_for_infective_endocarditis.duke_ie_criteria.clinical_notes IS 'Endocarditis MDT notes.';

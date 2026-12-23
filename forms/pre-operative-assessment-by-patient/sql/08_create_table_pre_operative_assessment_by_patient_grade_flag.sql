CREATE TABLE pre_operative_assessment_by_patient.grading_additional_flag (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    grade_id UUID NOT NULL
        REFERENCES pre_operative_assessment_by_patient.grade(id) ON DELETE CASCADE,
    flag_id VARCHAR(50) NOT NULL,
    category VARCHAR(50) NOT NULL DEFAULT ''
        CHECK (category IN (
            'difficult-airway',
            'severe-cardiac',
            'severe-respiratory',
            'severe-renal',
            'severe-hepatic',
            'severe-anaemia',
            'coagulopathy',
            'uncontrolled-diabetes',
            'severe-frailty',
            'recent-covid-19',
            'fasting-violation',
            'missing-crossmatch',
            'high-risk-medication',
            'capacity-concern',
            'paediatric',
            'safeguarding',
            'latex-allergy',
            'sux-apnoea',
            'pseudocholinesterase-deficiency',
            'malnutrition-risk',
            'Airway',
            'Allergy',
            'Anticoagulation',
            'Aspiration Risk',
            'Cardiac',
            'Cognitive',
            'Endocrine',
            'Haematological',
            'Incomplete',
            'Infection Control',
            'Malignant Hyperthermia',
            'Pregnancy',
            'Previous Anaesthesia',
            'Procedure',
            'Respiratory',
            'other',
            ''
        )),
    priority VARCHAR(10) NOT NULL DEFAULT ''
        CHECK (priority IN ('low', 'medium', 'high', '')),
    description VARCHAR(500) NOT NULL DEFAULT '',
    suggested_action VARCHAR(500) NOT NULL DEFAULT ''
);

CREATE INDEX index_grading_additional_flag_grade_id
    ON pre_operative_assessment_by_patient.grading_additional_flag(grade_id);

CREATE TRIGGER trigger_grading_additional_flag_updated_at
    BEFORE UPDATE ON pre_operative_assessment_by_patient.grading_additional_flag
    FOR EACH ROW
    EXECUTE FUNCTION pre_operative_assessment_by_patient.set_updated_at();

COMMENT ON TABLE pre_operative_assessment_by_patient.grading_additional_flag IS
    'Safety-critical flags that fire independently of the ASA grade, with priority and a suggested action for the perioperative team.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.grading_additional_flag.grade_id IS
    'Foreign key to the parent grade.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.grading_additional_flag.flag_id IS
    'Stable flag identifier (e.g. F-DIFFICULT-AIRWAY-001).';
COMMENT ON COLUMN pre_operative_assessment_by_patient.grading_additional_flag.category IS
    'Flag category.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.grading_additional_flag.priority IS
    'Priority: low, medium, high.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.grading_additional_flag.description IS
    'Human-readable description of what fired the flag.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.grading_additional_flag.suggested_action IS
    'Suggested clinical action (e.g. "prepare difficult-airway trolley").';

COMMENT ON COLUMN pre_operative_assessment_by_patient.grading_additional_flag.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.grading_additional_flag.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.grading_additional_flag.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN pre_operative_assessment_by_patient.grading_additional_flag.deleted_at IS
    'Timestamp when this row was deleted.';

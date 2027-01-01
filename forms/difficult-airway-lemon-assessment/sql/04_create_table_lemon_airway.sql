-- Main LEMON & Mallampati Difficult Airway Assessment record.

CREATE TABLE difficult_airway_lemon_assessment.lemon_airway (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES difficult_airway_lemon_assessment.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES difficult_airway_lemon_assessment.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('emergency', 'anaesthetics', 'icu', 'pre-hospital', '')),
    look_externally VARCHAR(25) NOT NULL DEFAULT '' CHECK (look_externally IN ('none', 'one-feature', 'multiple-or-trauma', 'three-features', 'four-features', '')),
    evaluate_332 VARCHAR(25) NOT NULL DEFAULT '' CHECK (evaluate_332 IN ('all-normal', 'one-abnormal', 'two-abnormal', 'all-three-abnormal', '')),
    mallampati_class VARCHAR(15) NOT NULL DEFAULT '' CHECK (mallampati_class IN ('class-1', 'class-2', 'class-3', 'class-4', '')),
    obstruction_obesity VARCHAR(25) NOT NULL DEFAULT '' CHECK (obstruction_obesity IN ('none', 'obesity-only', 'airway-obstruction', '')),
    neck_mobility VARCHAR(15) NOT NULL DEFAULT '' CHECK (neck_mobility IN ('normal', 'restricted', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_lemon_airway_patient_id ON difficult_airway_lemon_assessment.lemon_airway (patient_id);
CREATE INDEX idx_lemon_airway_clinician_id ON difficult_airway_lemon_assessment.lemon_airway (clinician_id);

CREATE TRIGGER trg_lemon_airway_updated_at
    BEFORE UPDATE ON difficult_airway_lemon_assessment.lemon_airway
    FOR EACH ROW
    EXECUTE FUNCTION difficult_airway_lemon_assessment.set_updated_at();

COMMENT ON TABLE difficult_airway_lemon_assessment.lemon_airway IS 'LEMON and Mallampati difficult airway assessment record.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway.look_externally IS 'External airway anatomy.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway.evaluate_332 IS '3-3-2 rule evaluation.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway.mallampati_class IS 'Modified Mallampati class.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway.obstruction_obesity IS 'Airway obstruction or severe obesity.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway.neck_mobility IS 'Cervical spine / neck mobility.';
COMMENT ON COLUMN difficult_airway_lemon_assessment.lemon_airway.clinical_notes IS 'Airway plan notes.';

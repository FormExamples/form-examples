-- Main PECARN Paediatric Head Injury Rule record.

CREATE TABLE pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES pecarn_paediatric_head_injury_rule.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES pecarn_paediatric_head_injury_rule.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('paediatric-ed', 'emergency-department', 'major-trauma-centre', 'urgent-treatment-centre', '')),
    age_group VARCHAR(15) NOT NULL DEFAULT '' CHECK (age_group IN ('under-2', '2-and-older', '')),
    gcs_under_15_or_ams VARCHAR(5) NOT NULL DEFAULT '' CHECK (gcs_under_15_or_ams IN ('yes', 'no', '')),
    palpable_skull_fracture VARCHAR(5) NOT NULL DEFAULT '' CHECK (palpable_skull_fracture IN ('yes', 'no', '')),
    basilar_skull_fracture_sign VARCHAR(5) NOT NULL DEFAULT '' CHECK (basilar_skull_fracture_sign IN ('yes', 'no', '')),
    non_frontal_haematoma VARCHAR(5) NOT NULL DEFAULT '' CHECK (non_frontal_haematoma IN ('yes', 'no', '')),
    loc_five_sec_or_more VARCHAR(5) NOT NULL DEFAULT '' CHECK (loc_five_sec_or_more IN ('yes', 'no', '')),
    not_acting_normally_per_parent VARCHAR(5) NOT NULL DEFAULT '' CHECK (not_acting_normally_per_parent IN ('yes', 'no', '')),
    any_loc VARCHAR(5) NOT NULL DEFAULT '' CHECK (any_loc IN ('yes', 'no', '')),
    history_of_vomiting VARCHAR(5) NOT NULL DEFAULT '' CHECK (history_of_vomiting IN ('yes', 'no', '')),
    severe_headache VARCHAR(5) NOT NULL DEFAULT '' CHECK (severe_headache IN ('yes', 'no', '')),
    severe_mechanism VARCHAR(5) NOT NULL DEFAULT '' CHECK (severe_mechanism IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_pecarn_head_injury_rule_patient_id ON pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule (patient_id);
CREATE INDEX idx_pecarn_head_injury_rule_clinician_id ON pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule (clinician_id);

CREATE TRIGGER trg_pecarn_head_injury_rule_updated_at
    BEFORE UPDATE ON pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule
    FOR EACH ROW
    EXECUTE FUNCTION pecarn_paediatric_head_injury_rule.set_updated_at();

COMMENT ON TABLE pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule IS 'PECARN Paediatric Head Injury Rule assessment record.';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.age_group IS 'PECARN age cohort.';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.gcs_under_15_or_ams IS 'GCS < 15 or altered mental status.';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.palpable_skull_fracture IS 'Palpable skull fracture (<2y).';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.basilar_skull_fracture_sign IS 'Basilar skull fracture signs (>=2y).';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.non_frontal_haematoma IS 'Non-frontal scalp haematoma (<2y).';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.loc_five_sec_or_more IS 'LOC >= 5 seconds (<2y).';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.not_acting_normally_per_parent IS 'Not acting normally per parent (<2y).';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.any_loc IS 'Any LOC (>=2y).';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.history_of_vomiting IS 'History of vomiting (>=2y).';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.severe_headache IS 'Severe headache (>=2y).';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.severe_mechanism IS 'Severe mechanism of injury.';
COMMENT ON COLUMN pecarn_paediatric_head_injury_rule.pecarn_head_injury_rule.clinical_notes IS 'Clinical notes.';

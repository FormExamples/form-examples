-- Main 4Ts Score for Heparin-Induced Thrombocytopenia (HIT) record.

CREATE TABLE four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES four_ts_score_for_heparin_induced_thrombocytopenia.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES four_ts_score_for_heparin_induced_thrombocytopenia.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('inpatient-ward', 'icu', 'haematology', 'surgical-ward', '')),
    thrombocytopenia VARCHAR(35) NOT NULL DEFAULT '' CHECK (thrombocytopenia IN ('drop-under-30-or-nadir-under-10', 'drop-30-to-50-or-nadir-10-19', 'drop-over-50-nadir-20', '')),
    timing VARCHAR(35) NOT NULL DEFAULT '' CHECK (timing IN ('within-4d-no-recent-exposure', 'consistent-unclear-or-after-10d', 'days-5-to-10-or-prior-30d', '')),
    thrombosis VARCHAR(35) NOT NULL DEFAULT '' CHECK (thrombosis IN ('none', 'progressive-recurrent-or-suspected', 'new-thrombosis-or-skin-necrosis', '')),
    other_causes VARCHAR(20) NOT NULL DEFAULT '' CHECK (other_causes IN ('definite', 'possible', 'none-apparent', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_four_ts_hit_score_patient_id ON four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score (patient_id);
CREATE INDEX idx_four_ts_hit_score_clinician_id ON four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score (clinician_id);

CREATE TRIGGER trg_four_ts_hit_score_updated_at
    BEFORE UPDATE ON four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score
    FOR EACH ROW
    EXECUTE FUNCTION four_ts_score_for_heparin_induced_thrombocytopenia.set_updated_at();

COMMENT ON TABLE four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score IS '4Ts pre-test probability score for Heparin-Induced Thrombocytopenia (HIT).';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score.thrombocytopenia IS '4Ts Thrombocytopenia criterion.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score.timing IS '4Ts Timing criterion.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score.thrombosis IS '4Ts Thrombosis criterion.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score.other_causes IS '4Ts Other causes criterion.';
COMMENT ON COLUMN four_ts_score_for_heparin_induced_thrombocytopenia.four_ts_hit_score.clinical_notes IS 'Clinical notes.';

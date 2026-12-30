-- Main WHO-5 Well-Being Index record.

CREATE TABLE who_5_well_being_index.who5_wellbeing_index (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES who_5_well_being_index.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES who_5_well_being_index.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'mental-health-clinic', 'occupational-health', 'self-assessment', '')),
    cheerful_good_spirits VARCHAR(5) NOT NULL DEFAULT '' CHECK (cheerful_good_spirits IN ('0', '1', '2', '3', '4', '5', '')),
    calm_relaxed VARCHAR(5) NOT NULL DEFAULT '' CHECK (calm_relaxed IN ('0', '1', '2', '3', '4', '5', '')),
    active_vigorous VARCHAR(5) NOT NULL DEFAULT '' CHECK (active_vigorous IN ('0', '1', '2', '3', '4', '5', '')),
    woke_fresh_rested VARCHAR(5) NOT NULL DEFAULT '' CHECK (woke_fresh_rested IN ('0', '1', '2', '3', '4', '5', '')),
    daily_life_interesting VARCHAR(5) NOT NULL DEFAULT '' CHECK (daily_life_interesting IN ('0', '1', '2', '3', '4', '5', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_who5_wellbeing_index_patient_id ON who_5_well_being_index.who5_wellbeing_index (patient_id);
CREATE INDEX idx_who5_wellbeing_index_clinician_id ON who_5_well_being_index.who5_wellbeing_index (clinician_id);

CREATE TRIGGER trg_who5_wellbeing_index_updated_at
    BEFORE UPDATE ON who_5_well_being_index.who5_wellbeing_index
    FOR EACH ROW
    EXECUTE FUNCTION who_5_well_being_index.set_updated_at();

COMMENT ON TABLE who_5_well_being_index.who5_wellbeing_index IS 'WHO-5 Well-Being Index (0-100%) assessment record.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index.cheerful_good_spirits IS '1. I have felt cheerful and in good spirits';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index.calm_relaxed IS '2. I have felt calm and relaxed';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index.active_vigorous IS '3. I have felt active and vigorous';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index.woke_fresh_rested IS '4. I woke up feeling fresh and rested';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index.daily_life_interesting IS '5. My daily life has been filled with things that interest me';
COMMENT ON COLUMN who_5_well_being_index.who5_wellbeing_index.clinical_notes IS 'Clinical notes.';

-- Main Barthel Index for Activities of Daily Living record.

CREATE TABLE barthel_index_for_activities_of_daily_living.barthel_adl_index (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES barthel_index_for_activities_of_daily_living.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES barthel_index_for_activities_of_daily_living.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('geriatric-ward', 'stroke-rehab', 'community', 'discharge-planning', '')),
    feeding VARCHAR(5) NOT NULL DEFAULT '' CHECK (feeding IN ('0', '5', '10', '')),
    bathing VARCHAR(5) NOT NULL DEFAULT '' CHECK (bathing IN ('0', '5', '')),
    grooming VARCHAR(5) NOT NULL DEFAULT '' CHECK (grooming IN ('0', '5', '')),
    dressing VARCHAR(5) NOT NULL DEFAULT '' CHECK (dressing IN ('0', '5', '10', '')),
    bowels VARCHAR(5) NOT NULL DEFAULT '' CHECK (bowels IN ('0', '5', '10', '')),
    bladder VARCHAR(5) NOT NULL DEFAULT '' CHECK (bladder IN ('0', '5', '10', '')),
    toilet_use VARCHAR(5) NOT NULL DEFAULT '' CHECK (toilet_use IN ('0', '5', '10', '')),
    transfers VARCHAR(5) NOT NULL DEFAULT '' CHECK (transfers IN ('0', '5', '10', '15', '')),
    mobility VARCHAR(5) NOT NULL DEFAULT '' CHECK (mobility IN ('0', '5', '10', '15', '')),
    stairs VARCHAR(5) NOT NULL DEFAULT '' CHECK (stairs IN ('0', '5', '10', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_barthel_adl_index_patient_id ON barthel_index_for_activities_of_daily_living.barthel_adl_index (patient_id);
CREATE INDEX idx_barthel_adl_index_clinician_id ON barthel_index_for_activities_of_daily_living.barthel_adl_index (clinician_id);

CREATE TRIGGER trg_barthel_adl_index_updated_at
    BEFORE UPDATE ON barthel_index_for_activities_of_daily_living.barthel_adl_index
    FOR EACH ROW
    EXECUTE FUNCTION barthel_index_for_activities_of_daily_living.set_updated_at();

COMMENT ON TABLE barthel_index_for_activities_of_daily_living.barthel_adl_index IS 'Barthel Index for Activities of Daily Living (0-100) record.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.feeding IS 'Feeding';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.bathing IS 'Bathing';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.grooming IS 'Grooming';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.dressing IS 'Dressing';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.bowels IS 'Bowel control';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.bladder IS 'Bladder control';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.toilet_use IS 'Toilet use';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.transfers IS 'Transfers (bed to chair and back)';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.mobility IS 'Mobility on level surfaces';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.stairs IS 'Stairs';
COMMENT ON COLUMN barthel_index_for_activities_of_daily_living.barthel_adl_index.clinical_notes IS 'Clinical notes.';

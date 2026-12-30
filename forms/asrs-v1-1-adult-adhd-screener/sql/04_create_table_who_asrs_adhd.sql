-- Main WHO Adult ADHD Self-Report Scale (ASRS v1.1) record.

CREATE TABLE asrs_v1_1_adult_adhd_screener.who_asrs_adhd (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES asrs_v1_1_adult_adhd_screener.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES asrs_v1_1_adult_adhd_screener.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('primary-care', 'psychiatry', 'self-assessment', '')),
    a1_wrap_up_details VARCHAR(15) NOT NULL DEFAULT '' CHECK (a1_wrap_up_details IN ('never', 'rarely', 'sometimes', 'often', 'very-often', '')),
    a2_organization VARCHAR(15) NOT NULL DEFAULT '' CHECK (a2_organization IN ('never', 'rarely', 'sometimes', 'often', 'very-often', '')),
    a3_appointments VARCHAR(15) NOT NULL DEFAULT '' CHECK (a3_appointments IN ('never', 'rarely', 'sometimes', 'often', 'very-often', '')),
    a4_avoid_thought_tasks VARCHAR(15) NOT NULL DEFAULT '' CHECK (a4_avoid_thought_tasks IN ('never', 'rarely', 'sometimes', 'often', 'very-often', '')),
    a5_fidget VARCHAR(15) NOT NULL DEFAULT '' CHECK (a5_fidget IN ('never', 'rarely', 'sometimes', 'often', 'very-often', '')),
    a6_overly_active VARCHAR(15) NOT NULL DEFAULT '' CHECK (a6_overly_active IN ('never', 'rarely', 'sometimes', 'often', 'very-often', '')),
    part_b_shaded_count VARCHAR(10) NOT NULL DEFAULT '' CHECK (part_b_shaded_count IN ('0-to-3', '4-to-7', '8-to-12', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_who_asrs_adhd_patient_id ON asrs_v1_1_adult_adhd_screener.who_asrs_adhd (patient_id);
CREATE INDEX idx_who_asrs_adhd_clinician_id ON asrs_v1_1_adult_adhd_screener.who_asrs_adhd (clinician_id);

CREATE TRIGGER trg_who_asrs_adhd_updated_at
    BEFORE UPDATE ON asrs_v1_1_adult_adhd_screener.who_asrs_adhd
    FOR EACH ROW
    EXECUTE FUNCTION asrs_v1_1_adult_adhd_screener.set_updated_at();

COMMENT ON TABLE asrs_v1_1_adult_adhd_screener.who_asrs_adhd IS 'WHO Adult ADHD Self-Report Scale (ASRS v1.1) record.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.a1_wrap_up_details IS 'Part A Q1 — Trouble wrapping up final details of a project once challenging parts are done';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.a2_organization IS 'Part A Q2 — Difficulty getting things in order for tasks requiring organization';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.a3_appointments IS 'Part A Q3 — Problems remembering appointments or obligations';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.a4_avoid_thought_tasks IS 'Part A Q4 — Avoid or delay starting tasks that require a lot of thought';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.a5_fidget IS 'Part A Q5 — Fidget or squirm with hands or feet when sitting for a long time';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.a6_overly_active IS 'Part A Q6 — Feel overly active and compelled to do things, as if driven by a motor';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.part_b_shaded_count IS 'WHO ASRS Part B shaded symptom count band.';
COMMENT ON COLUMN asrs_v1_1_adult_adhd_screener.who_asrs_adhd.clinical_notes IS 'Clinical notes.';

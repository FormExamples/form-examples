-- Main M-CHAT-R/F Toddler Autism Screening record.

CREATE TABLE m_chat_rf_autism_screening.mchat_rf_screening (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,

    patient_id UUID NOT NULL REFERENCES m_chat_rf_autism_screening.patient(id) ON DELETE RESTRICT,
    clinician_id UUID REFERENCES m_chat_rf_autism_screening.clinician(id) ON DELETE RESTRICT,

    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'amended', 'signed', '')),
    patient_identifier VARCHAR(64) NOT NULL DEFAULT '',
    assessed_at TIMESTAMPTZ,
    care_setting VARCHAR(30) NOT NULL DEFAULT '' CHECK (care_setting IN ('health-visiting', 'primary-care', 'paediatric-clinic', 'early-years', '')),
    q01_follows_point VARCHAR(5) NOT NULL DEFAULT '' CHECK (q01_follows_point IN ('yes', 'no', '')),
    q02_suspected_deaf VARCHAR(5) NOT NULL DEFAULT '' CHECK (q02_suspected_deaf IN ('yes', 'no', '')),
    q03_pretend_play VARCHAR(5) NOT NULL DEFAULT '' CHECK (q03_pretend_play IN ('yes', 'no', '')),
    q04_climbs_things VARCHAR(5) NOT NULL DEFAULT '' CHECK (q04_climbs_things IN ('yes', 'no', '')),
    q05_unusual_finger_movements VARCHAR(5) NOT NULL DEFAULT '' CHECK (q05_unusual_finger_movements IN ('yes', 'no', '')),
    q06_points_to_ask VARCHAR(5) NOT NULL DEFAULT '' CHECK (q06_points_to_ask IN ('yes', 'no', '')),
    q07_points_to_show VARCHAR(5) NOT NULL DEFAULT '' CHECK (q07_points_to_show IN ('yes', 'no', '')),
    q08_interest_in_children VARCHAR(5) NOT NULL DEFAULT '' CHECK (q08_interest_in_children IN ('yes', 'no', '')),
    q09_shows_objects VARCHAR(5) NOT NULL DEFAULT '' CHECK (q09_shows_objects IN ('yes', 'no', '')),
    q10_responds_to_name VARCHAR(5) NOT NULL DEFAULT '' CHECK (q10_responds_to_name IN ('yes', 'no', '')),
    q11_smiles_back VARCHAR(5) NOT NULL DEFAULT '' CHECK (q11_smiles_back IN ('yes', 'no', '')),
    q12_upset_by_noise VARCHAR(5) NOT NULL DEFAULT '' CHECK (q12_upset_by_noise IN ('yes', 'no', '')),
    q13_walks VARCHAR(5) NOT NULL DEFAULT '' CHECK (q13_walks IN ('yes', 'no', '')),
    q14_eye_contact VARCHAR(5) NOT NULL DEFAULT '' CHECK (q14_eye_contact IN ('yes', 'no', '')),
    q15_copies_actions VARCHAR(5) NOT NULL DEFAULT '' CHECK (q15_copies_actions IN ('yes', 'no', '')),
    q16_looks_where_you_look VARCHAR(5) NOT NULL DEFAULT '' CHECK (q16_looks_where_you_look IN ('yes', 'no', '')),
    q17_seeks_attention VARCHAR(5) NOT NULL DEFAULT '' CHECK (q17_seeks_attention IN ('yes', 'no', '')),
    q18_understands_instructions VARCHAR(5) NOT NULL DEFAULT '' CHECK (q18_understands_instructions IN ('yes', 'no', '')),
    q19_checks_face_when_new VARCHAR(5) NOT NULL DEFAULT '' CHECK (q19_checks_face_when_new IN ('yes', 'no', '')),
    q20_likes_movement VARCHAR(5) NOT NULL DEFAULT '' CHECK (q20_likes_movement IN ('yes', 'no', '')),
    clinical_notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX idx_mchat_rf_screening_patient_id ON m_chat_rf_autism_screening.mchat_rf_screening (patient_id);
CREATE INDEX idx_mchat_rf_screening_clinician_id ON m_chat_rf_autism_screening.mchat_rf_screening (clinician_id);

CREATE TRIGGER trg_mchat_rf_screening_updated_at
    BEFORE UPDATE ON m_chat_rf_autism_screening.mchat_rf_screening
    FOR EACH ROW
    EXECUTE FUNCTION m_chat_rf_autism_screening.set_updated_at();

COMMENT ON TABLE m_chat_rf_autism_screening.mchat_rf_screening IS 'M-CHAT-R/F 20-item toddler autism screening record.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.id IS 'Primary key UUID, auto-generated.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.created_at IS 'Timestamp when the record was created.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.updated_at IS 'Timestamp when the record was updated most-recently.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.deleted_at IS 'Timestamp when the record was deleted a.k.a. soft-removed.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.patient_id IS 'Foreign key to the patient (restricts delete).';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.clinician_id IS 'Foreign key to the assessing clinician (restricts delete).';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.status IS 'Workflow status: draft, submitted, amended, or signed.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.patient_identifier IS 'Local patient identifier.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.assessed_at IS 'Date and time of assessment.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.care_setting IS 'Care setting where assessment occurred.';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q01_follows_point IS '1. Follows when you point at something across the room';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q02_suspected_deaf IS '2. Ever wondered if child might be deaf (reverse-scored)';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q03_pretend_play IS '3. Plays pretend or make-believe';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q04_climbs_things IS '4. Likes climbing on things';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q05_unusual_finger_movements IS '5. Makes unusual finger movements near eyes (reverse-scored)';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q06_points_to_ask IS '6. Points with one finger to ask for something';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q07_points_to_show IS '7. Points with one finger to show something interesting';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q08_interest_in_children IS '8. Interested in other children';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q09_shows_objects IS '9. Shows you things by bringing or holding them up to share';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q10_responds_to_name IS '10. Responds when you call their name';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q11_smiles_back IS '11. Smiles back when you smile at them';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q12_upset_by_noise IS '12. Gets upset by everyday noises (reverse-scored)';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q13_walks IS '13. Walks independently';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q14_eye_contact IS '14. Looks you in the eye when talking/playing/dressing';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q15_copies_actions IS '15. Tries to copy what you do';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q16_looks_where_you_look IS '16. Turns head to look at what you are looking at';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q17_seeks_attention IS '17. Tries to get you to watch them';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q18_understands_instructions IS '18. Understands when you tell them to do something';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q19_checks_face_when_new IS '19. Looks at your face to check your reaction when something new happens';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.q20_likes_movement IS '20. Likes movement activities (bouncing, swinging)';
COMMENT ON COLUMN m_chat_rf_autism_screening.mchat_rf_screening.clinical_notes IS 'Clinical notes.';

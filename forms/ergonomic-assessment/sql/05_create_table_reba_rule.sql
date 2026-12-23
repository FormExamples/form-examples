CREATE TABLE ergonomic_assessment.reba_rule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    -- Human-readable rule code (e.g. 'REBA-NECK'). Stable identifier.
    code TEXT NOT NULL UNIQUE,
    -- Part of the REBA worksheet
    system          TEXT NOT NULL,
    -- Human-readable description
    description     TEXT NOT NULL,
    -- The most the item can score
    score           INTEGER NOT NULL CHECK (score >= 0 AND score <= 15)
);

COMMENT ON TABLE ergonomic_assessment.reba_rule IS
    'Reference table of REBA scoring rules. Each rule has an ID, system, description, and score contribution.';
COMMENT ON COLUMN ergonomic_assessment.reba_rule.code IS
    'Rule code (e.g. REBA-NECK). UNIQUE stable identifier used by application code and audit records.';
COMMENT ON COLUMN ergonomic_assessment.reba_rule.system IS
    'Part of the REBA worksheet, e.g. Neck, Trunk, Load, Coupling, Activity.';
COMMENT ON COLUMN ergonomic_assessment.reba_rule.description IS
    'Human-readable description of the condition this rule detects.';
COMMENT ON COLUMN ergonomic_assessment.reba_rule.score IS
    'The most the item can score (0-15). The score given is on grading_fired_rule.';

COMMENT ON COLUMN ergonomic_assessment.reba_rule.id IS
    'Primary key UUID, auto-generated.';
COMMENT ON COLUMN ergonomic_assessment.reba_rule.created_at IS
    'Timestamp when this row was created.';
COMMENT ON COLUMN ergonomic_assessment.reba_rule.updated_at IS
    'Timestamp when this row was updated.';
COMMENT ON COLUMN ergonomic_assessment.reba_rule.deleted_at IS
    'Timestamp when this row was deleted.';
-- ─── Seed REBA rules ─────────────────────────────────────
INSERT INTO ergonomic_assessment.reba_rule (code, system, description, score) VALUES
    ('REBA-NECK', 'Neck', 'Neck score', 3),
    ('REBA-TRUNK', 'Trunk', 'Trunk score', 5),
    ('REBA-LEGS', 'Legs', 'Leg score', 4),
    ('REBA-LOAD', 'Load', 'Load weight', 2),
    ('REBA-SHOCK', 'Load', 'Shock or rapid build-up of force', 1),
    ('REBA-UPPER-ARM', 'Upper arm', 'Upper arm score', 6),
    ('REBA-LOWER-ARM', 'Lower arm', 'Lower arm score', 2),
    ('REBA-WRIST', 'Wrist', 'Wrist score', 3),
    ('REBA-COUPLING', 'Coupling', 'Coupling (grip)', 3),
    ('REBA-STATIC', 'Activity', 'Posture held for longer than 1 minute', 1),
    ('REBA-REPEATED', 'Activity', 'Small-range actions repeated more than 4 times a minute', 1),
    ('REBA-RAPID', 'Activity', 'Rapid large changes in posture, or an unstable base', 1);


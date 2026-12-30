-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION critical_care_pain_observation_tool.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

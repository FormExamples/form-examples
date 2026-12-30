-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION pecarn_paediatric_head_injury_rule.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

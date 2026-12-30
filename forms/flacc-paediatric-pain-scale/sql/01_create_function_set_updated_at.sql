-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION flacc_paediatric_pain_scale.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

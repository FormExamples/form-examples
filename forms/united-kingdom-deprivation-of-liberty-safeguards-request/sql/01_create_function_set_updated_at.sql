-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION united_kingdom_deprivation_of_liberty_safeguards_request.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

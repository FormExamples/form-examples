-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION surgical_site_infection_surveillance.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

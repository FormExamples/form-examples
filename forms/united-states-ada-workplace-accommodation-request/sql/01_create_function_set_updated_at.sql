-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION united_states_ada_workplace_accommodation_request.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

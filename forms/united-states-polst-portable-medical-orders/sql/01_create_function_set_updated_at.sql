-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION united_states_polst_portable_medical_orders.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

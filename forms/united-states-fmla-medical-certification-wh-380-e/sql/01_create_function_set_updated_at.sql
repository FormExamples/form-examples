-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION united_states_fmla_medical_certification_wh_380_e.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

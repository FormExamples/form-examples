-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION home_blood_pressure_monitoring_average_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

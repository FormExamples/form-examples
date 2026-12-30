-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION hba1c_to_estimated_average_glucose_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

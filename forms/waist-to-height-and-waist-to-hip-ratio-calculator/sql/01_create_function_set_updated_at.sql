-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION waist_to_height_and_waist_to_hip_ratio_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

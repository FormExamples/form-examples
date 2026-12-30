-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION a_a_oxygen_gradient_and_p_f_ratio_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

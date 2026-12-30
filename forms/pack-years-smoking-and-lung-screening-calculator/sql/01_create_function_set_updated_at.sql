-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION pack_years_smoking_and_lung_screening_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

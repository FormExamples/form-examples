-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION estimated_due_date_and_gestational_age_calculator.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

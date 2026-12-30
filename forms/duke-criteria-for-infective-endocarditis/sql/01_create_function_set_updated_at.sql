-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION duke_criteria_for_infective_endocarditis.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

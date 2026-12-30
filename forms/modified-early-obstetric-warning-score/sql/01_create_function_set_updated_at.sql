-- Trigger helper to maintain updated_at timestamps.
CREATE OR REPLACE FUNCTION modified_early_obstetric_warning_score.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

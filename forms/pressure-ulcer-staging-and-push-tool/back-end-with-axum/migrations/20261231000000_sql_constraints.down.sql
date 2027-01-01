ALTER TABLE "pressure_ulcer_pushes" DROP CONSTRAINT IF EXISTS "pressure_ulcer_pushes_length_x_width_check";
ALTER TABLE "pressure_ulcer_pushes" ADD CONSTRAINT "pressure_ulcer_pushes_length_x_width_check" CHECK (length_x_width IN ('0', '1', '3', '6', '8', '10', '')) NOT VALID;

ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_control_level_length";
ALTER TABLE "grades" DROP CONSTRAINT IF EXISTS "grades_control_level_check";
UPDATE "grades" SET "control_level" = 'well_controlled' WHERE "control_level" = 'well-controlled';
UPDATE "grades" SET "control_level" = 'not_well_controlled' WHERE "control_level" = 'not-well-controlled';
UPDATE "grades" SET "control_level" = 'very_poorly_controlled' WHERE "control_level" = 'very-poorly-controlled';
ALTER TABLE "grades" ALTER COLUMN "control_level" SET DEFAULT 'not_well_controlled';
ALTER TABLE "grades" ADD CONSTRAINT "grades_control_level_check" CHECK (control_level IN ('well_controlled', 'not_well_controlled', 'very_poorly_controlled')) NOT VALID;
ALTER TABLE "grades" ADD CONSTRAINT "grades_control_level_length" CHECK (char_length(control_level) <= 20) NOT VALID;

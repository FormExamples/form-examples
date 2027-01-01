-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "duke_ie_criterias" DROP CONSTRAINT IF EXISTS "duke_ie_criterias_minor_physical_exam_length";
ALTER TABLE "duke_ie_criterias" DROP CONSTRAINT IF EXISTS "duke_ie_criterias_minor_imaging_length";
ALTER TABLE "duke_ie_criterias" DROP CONSTRAINT IF EXISTS "duke_ie_criterias_minor_physical_exam_check";
ALTER TABLE "duke_ie_criterias" DROP CONSTRAINT IF EXISTS "duke_ie_criterias_minor_imaging_check";
ALTER TABLE "duke_ie_criterias" DROP COLUMN "minor_physical_exam";
ALTER TABLE "duke_ie_criterias" DROP COLUMN "minor_imaging";

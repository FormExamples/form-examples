-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "duke_ie_criterias" ADD COLUMN "minor_imaging" varchar DEFAULT '' NOT NULL;
ALTER TABLE "duke_ie_criterias" ADD COLUMN "minor_physical_exam" varchar DEFAULT '' NOT NULL;
ALTER TABLE "duke_ie_criterias" ADD CONSTRAINT "duke_ie_criterias_minor_imaging_check" CHECK (minor_imaging IN ('yes', 'no', '')) NOT VALID;
ALTER TABLE "duke_ie_criterias" ADD CONSTRAINT "duke_ie_criterias_minor_physical_exam_check" CHECK (minor_physical_exam IN ('yes', 'no', '')) NOT VALID;
ALTER TABLE "duke_ie_criterias" ADD CONSTRAINT "duke_ie_criterias_minor_imaging_length" CHECK (char_length("minor_imaging") <= 5) NOT VALID;
ALTER TABLE "duke_ie_criterias" ADD CONSTRAINT "duke_ie_criterias_minor_physical_exam_length" CHECK (char_length("minor_physical_exam") <= 5) NOT VALID;

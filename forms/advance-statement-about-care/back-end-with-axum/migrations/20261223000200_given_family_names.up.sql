-- The parts of a name are given_name and family_name. A stored single name moves
-- to family_name, because no rule can divide it.
ALTER TABLE "patients" DROP CONSTRAINT IF EXISTS "patients_name_length";
ALTER TABLE "patients" RENAME COLUMN "name" TO "family_name";
ALTER TABLE "patients" ADD COLUMN "given_name" varchar DEFAULT '' NOT NULL;
ALTER TABLE "patients" ADD CONSTRAINT "patients_given_name_length" CHECK (char_length("given_name") <= 255) NOT VALID;
ALTER TABLE "patients" ADD CONSTRAINT "patients_family_name_length" CHECK (char_length("family_name") <= 255) NOT VALID;
ALTER TABLE "assessments" DROP CONSTRAINT IF EXISTS "assessments_full_name_length";
ALTER TABLE "assessments" RENAME COLUMN "full_name" TO "family_name";
ALTER TABLE "assessments" ADD COLUMN "given_name" varchar DEFAULT '' NOT NULL;
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_given_name_length" CHECK (char_length("given_name") <= 255) NOT VALID;
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_family_name_length" CHECK (char_length("family_name") <= 255) NOT VALID;

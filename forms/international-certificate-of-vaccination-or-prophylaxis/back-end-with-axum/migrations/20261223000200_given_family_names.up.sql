-- The parts of a name are given_name and family_name.
ALTER TABLE "patients" DROP CONSTRAINT IF EXISTS "patients_surname_length";
ALTER TABLE "patients" RENAME COLUMN "surname" TO "family_name";
ALTER TABLE "patients" ADD CONSTRAINT "patients_family_name_length" CHECK (char_length("family_name") <= 255) NOT VALID;
ALTER TABLE "patients" DROP CONSTRAINT IF EXISTS "patients_given_names_length";
ALTER TABLE "patients" RENAME COLUMN "given_names" TO "given_name";
ALTER TABLE "patients" ADD CONSTRAINT "patients_given_name_length" CHECK (char_length("given_name") <= 255) NOT VALID;

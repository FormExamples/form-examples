ALTER TABLE "patients" DROP CONSTRAINT IF EXISTS "patients_family_name_length";
ALTER TABLE "patients" DROP CONSTRAINT IF EXISTS "patients_given_name_length";
ALTER TABLE "patients" RENAME COLUMN "given_name" TO "forenames";
ALTER TABLE "patients" RENAME COLUMN "family_name" TO "surname";
ALTER TABLE "patients" ADD CONSTRAINT "patients_surname_length" CHECK (char_length(surname) <= 255) NOT VALID;
ALTER TABLE "patients" ADD CONSTRAINT "patients_forenames_length" CHECK (char_length(forenames) <= 255) NOT VALID;

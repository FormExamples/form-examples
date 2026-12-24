ALTER TABLE "patients" DROP CONSTRAINT IF EXISTS "patients_given_name_length";
ALTER TABLE "patients" RENAME COLUMN "given_name" TO "given_names";
ALTER TABLE "patients" ADD CONSTRAINT "patients_given_names_length" CHECK (char_length(given_names) <= 255) NOT VALID;

ALTER TABLE "patients" DROP CONSTRAINT IF EXISTS "patients_given_name_length";
ALTER TABLE "patients" DROP CONSTRAINT IF EXISTS "patients_family_name_length";
ALTER TABLE "united_kingdom_birth_registrations" RENAME COLUMN "child_family_name" TO "child_surname";
ALTER TABLE "united_kingdom_birth_registrations" RENAME COLUMN "child_given_name" TO "child_forenames";
UPDATE "patients" SET "family_name" = trim("given_name" || ' ' || "family_name");
ALTER TABLE "patients" DROP COLUMN "given_name";
ALTER TABLE "patients" RENAME COLUMN "family_name" TO "name";
ALTER TABLE "patients" ADD CONSTRAINT "patients_name_length" CHECK (char_length(name) <= 255) NOT VALID;

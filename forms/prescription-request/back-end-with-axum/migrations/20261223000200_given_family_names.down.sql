ALTER TABLE "patients" DROP CONSTRAINT IF EXISTS "patients_given_name_length";
ALTER TABLE "patients" DROP CONSTRAINT IF EXISTS "patients_family_name_length";
UPDATE "clinicians" SET "family_name" = trim("given_name" || ' ' || "family_name");
ALTER TABLE "clinicians" DROP COLUMN "given_name";
ALTER TABLE "clinicians" RENAME COLUMN "family_name" TO "name";
UPDATE "patients" SET "family_name" = trim("given_name" || ' ' || "family_name");
ALTER TABLE "patients" DROP COLUMN "given_name";
ALTER TABLE "patients" RENAME COLUMN "family_name" TO "name";
ALTER TABLE "patients" ADD CONSTRAINT "patients_name_length" CHECK (char_length(name) <= 255) NOT VALID;

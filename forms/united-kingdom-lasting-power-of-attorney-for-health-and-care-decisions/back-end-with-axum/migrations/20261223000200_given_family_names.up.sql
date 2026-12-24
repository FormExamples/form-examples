-- The parts of a name are given_name and family_name.
ALTER TABLE "donors" DROP CONSTRAINT IF EXISTS "donors_given_names_length";
ALTER TABLE "donors" RENAME COLUMN "given_names" TO "given_name";
ALTER TABLE "donors" ADD CONSTRAINT "donors_given_name_length" CHECK (char_length("given_name") <= 255) NOT VALID;
ALTER TABLE "attorneys" DROP CONSTRAINT IF EXISTS "attorneys_given_names_length";
ALTER TABLE "attorneys" RENAME COLUMN "given_names" TO "given_name";
ALTER TABLE "attorneys" ADD CONSTRAINT "attorneys_given_name_length" CHECK (char_length("given_name") <= 255) NOT VALID;
ALTER TABLE "replacement_attorneys" DROP CONSTRAINT IF EXISTS "replacement_attorneys_given_names_length";
ALTER TABLE "replacement_attorneys" RENAME COLUMN "given_names" TO "given_name";
ALTER TABLE "replacement_attorneys" ADD CONSTRAINT "replacement_attorneys_given_name_length" CHECK (char_length("given_name") <= 255) NOT VALID;
ALTER TABLE "certificate_providers" DROP CONSTRAINT IF EXISTS "certificate_providers_given_names_length";
ALTER TABLE "certificate_providers" RENAME COLUMN "given_names" TO "given_name";
ALTER TABLE "certificate_providers" ADD CONSTRAINT "certificate_providers_given_name_length" CHECK (char_length("given_name") <= 255) NOT VALID;
ALTER TABLE "person_to_notifies" DROP CONSTRAINT IF EXISTS "person_to_notifies_given_names_length";
ALTER TABLE "person_to_notifies" RENAME COLUMN "given_names" TO "given_name";
ALTER TABLE "person_to_notifies" ADD CONSTRAINT "person_to_notifies_given_name_length" CHECK (char_length("given_name") <= 255) NOT VALID;

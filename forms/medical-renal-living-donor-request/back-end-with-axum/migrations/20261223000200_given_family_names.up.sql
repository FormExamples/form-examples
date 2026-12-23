-- The parts of a name are given_name and family_name.
ALTER TABLE "donors" DROP CONSTRAINT IF EXISTS "donors_given_names_length";
ALTER TABLE "donors" RENAME COLUMN "given_names" TO "given_name";
ALTER TABLE "donors" ADD CONSTRAINT "donors_given_name_length" CHECK (char_length("given_name") <= 255) NOT VALID;
ALTER TABLE "recipients" DROP CONSTRAINT IF EXISTS "recipients_given_names_length";
ALTER TABLE "recipients" RENAME COLUMN "given_names" TO "given_name";
ALTER TABLE "recipients" ADD CONSTRAINT "recipients_given_name_length" CHECK (char_length("given_name") <= 255) NOT VALID;

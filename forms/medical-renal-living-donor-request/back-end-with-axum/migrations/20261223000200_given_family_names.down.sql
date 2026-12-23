ALTER TABLE "donors" DROP CONSTRAINT IF EXISTS "donors_given_name_length";
ALTER TABLE "recipients" DROP CONSTRAINT IF EXISTS "recipients_given_name_length";
ALTER TABLE "recipients" RENAME COLUMN "given_name" TO "given_names";
ALTER TABLE "donors" RENAME COLUMN "given_name" TO "given_names";
ALTER TABLE "donors" ADD CONSTRAINT "donors_given_names_length" CHECK (char_length(given_names) <= 255) NOT VALID;
ALTER TABLE "recipients" ADD CONSTRAINT "recipients_given_names_length" CHECK (char_length(given_names) <= 255) NOT VALID;

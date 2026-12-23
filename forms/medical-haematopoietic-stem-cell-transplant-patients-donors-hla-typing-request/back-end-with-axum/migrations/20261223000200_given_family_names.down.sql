ALTER TABLE "subjects" DROP CONSTRAINT IF EXISTS "subjects_given_name_length";
ALTER TABLE "hsct_hla_typing_requests" DROP CONSTRAINT IF EXISTS "hsct_hla_typing_requests_recipient_given_name_length";
ALTER TABLE "hsct_hla_typing_requests" RENAME COLUMN "recipient_given_name" TO "recipient_given_names";
ALTER TABLE "subjects" RENAME COLUMN "given_name" TO "given_names";
ALTER TABLE "subjects" ADD CONSTRAINT "subjects_given_names_length" CHECK (char_length(given_names) <= 255) NOT VALID;
ALTER TABLE "hsct_hla_typing_requests" ADD CONSTRAINT "hsct_hla_typing_requests_recipient_given_names_length" CHECK (char_length(recipient_given_names) <= 255) NOT VALID;

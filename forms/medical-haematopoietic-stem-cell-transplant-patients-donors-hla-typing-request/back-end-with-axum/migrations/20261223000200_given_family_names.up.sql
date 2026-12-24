-- The parts of a name are given_name and family_name.
ALTER TABLE "subjects" DROP CONSTRAINT IF EXISTS "subjects_given_names_length";
ALTER TABLE "subjects" RENAME COLUMN "given_names" TO "given_name";
ALTER TABLE "subjects" ADD CONSTRAINT "subjects_given_name_length" CHECK (char_length("given_name") <= 255) NOT VALID;
ALTER TABLE "hsct_hla_typing_requests" DROP CONSTRAINT IF EXISTS "hsct_hla_typing_requests_recipient_given_names_length";
ALTER TABLE "hsct_hla_typing_requests" RENAME COLUMN "recipient_given_names" TO "recipient_given_name";
ALTER TABLE "hsct_hla_typing_requests" ADD CONSTRAINT "hsct_hla_typing_requests_recipient_given_name_length" CHECK (char_length("recipient_given_name") <= 255) NOT VALID;

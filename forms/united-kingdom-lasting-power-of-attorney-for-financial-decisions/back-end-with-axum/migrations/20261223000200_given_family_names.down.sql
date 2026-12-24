ALTER TABLE "lpa_registration_recipients" RENAME COLUMN "other_family_name" TO "other_last_name";
ALTER TABLE "lpa_registration_recipients" RENAME COLUMN "other_given_name" TO "other_first_names";
ALTER TABLE "people" RENAME COLUMN "family_name" TO "last_name";
ALTER TABLE "people" RENAME COLUMN "given_name" TO "first_names";

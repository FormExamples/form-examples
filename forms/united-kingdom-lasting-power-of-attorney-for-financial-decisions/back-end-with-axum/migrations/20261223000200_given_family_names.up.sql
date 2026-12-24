-- The parts of a name are given_name and family_name.
ALTER TABLE "people" RENAME COLUMN "first_names" TO "given_name";
ALTER TABLE "people" RENAME COLUMN "last_name" TO "family_name";
ALTER TABLE "lpa_registration_recipients" RENAME COLUMN "other_first_names" TO "other_given_name";
ALTER TABLE "lpa_registration_recipients" RENAME COLUMN "other_last_name" TO "other_family_name";

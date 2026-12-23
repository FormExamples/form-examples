ALTER TABLE "united_kingdom_birth_registration_grade_flags" DROP CONSTRAINT IF EXISTS "united_kingdom_birth_registration_grade_flags_descript_8b5ac114";
ALTER TABLE "united_kingdom_birth_registration_grade_flags" ADD CONSTRAINT "united_kingdom_birth_registration_grade_flags_descript_8b5ac114" CHECK (char_length(description) <= 500) NOT VALID;

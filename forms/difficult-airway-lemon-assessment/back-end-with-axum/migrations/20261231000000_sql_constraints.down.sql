ALTER TABLE "lemon_airways" DROP CONSTRAINT IF EXISTS "lemon_airways_look_externally_check";
ALTER TABLE "lemon_airways" ADD CONSTRAINT "lemon_airways_look_externally_check" CHECK (look_externally IN ('none', 'one-feature', 'multiple-or-trauma', '')) NOT VALID;

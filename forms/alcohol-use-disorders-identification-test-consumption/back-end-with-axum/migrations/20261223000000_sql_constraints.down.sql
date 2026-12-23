ALTER TABLE "audit_c_grade_rules" DROP CONSTRAINT IF EXISTS "audit_c_grade_rules_item_length";
ALTER TABLE "audit_c_grade_rules" DROP CONSTRAINT IF EXISTS "audit_c_grade_rules_item_check";
UPDATE "audit_c_grade_rules" SET "item" = 'frequency' WHERE "item" = 'frequency-of-drinking';
UPDATE "audit_c_grade_rules" SET "item" = 'quantity' WHERE "item" = 'typical-quantity';
UPDATE "audit_c_grade_rules" SET "item" = 'binge-frequency' WHERE "item" = 'heavy-episode-frequency';
UPDATE "audit_c_grade_rules" SET "item" = 'band' WHERE "item" = 'total';
ALTER TABLE "audit_c_grade_rules" ADD CONSTRAINT "audit_c_grade_rules_item_check" CHECK (item IN ('frequency', 'quantity', 'binge-frequency', 'band')) NOT VALID;
ALTER TABLE "audit_c_grade_rules" ADD CONSTRAINT "audit_c_grade_rules_item_length" CHECK (char_length(item) <= 20) NOT VALID;

-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "property_tax_exemption_application_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "property_tax_exemption_application_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

-- The sql/ columns the crate lacked, with their CHECKs.
ALTER TABLE "united_states_durable_financial_power_of_attorney_grades" ADD COLUMN "provisional" boolean DEFAULT FALSE NOT NULL;
ALTER TABLE "united_states_durable_financial_power_of_attorney_grades" ADD COLUMN "missing_items" jsonb DEFAULT '[]' NOT NULL;

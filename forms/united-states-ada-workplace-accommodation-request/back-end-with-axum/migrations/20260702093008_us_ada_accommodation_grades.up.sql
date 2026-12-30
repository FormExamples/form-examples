CREATE TABLE IF NOT EXISTS "us_ada_accommodation_grades" (
    created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" uuid PRIMARY KEY,
    "deleted_at" timestamp with time zone NULL,
    "score" integer NULL,
    "risk_band" varchar NOT NULL DEFAULT '',
    "recommended_action" text NOT NULL DEFAULT '',
    "graded_at" timestamp with time zone NOT NULL,
    "us_ada_accommodation_id" uuid NOT NULL,
    "provisional" boolean NOT NULL DEFAULT FALSE,
    "missing_items" jsonb NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT "fk_us_ada_accommodation_grades_parent" FOREIGN KEY ("us_ada_accommodation_id") REFERENCES "us_ada_accommodations" (id) ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE us_ada_accommodation_grades ALTER COLUMN id SET DEFAULT gen_random_uuid();

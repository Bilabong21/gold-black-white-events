-- V4: Optional PDF attachment for church calendar entries
-- (e.g. conference programme), stored as a data URL like logos/flyers.

ALTER TABLE church_calendar ADD COLUMN IF NOT EXISTS pdf_url TEXT;
ALTER TABLE church_calendar ADD COLUMN IF NOT EXISTS pdf_name VARCHAR(255);

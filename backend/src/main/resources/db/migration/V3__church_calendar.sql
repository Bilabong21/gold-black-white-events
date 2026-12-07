-- V3: Church calendar — entries added by admins and shown on the public site.

CREATE TABLE IF NOT EXISTS church_calendar (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE,
    event_time VARCHAR(30),
    location VARCHAR(255),
    category VARCHAR(100),
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

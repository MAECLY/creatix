-- Migration: Scheduled Reports for VIP users
-- Allows VIP users to schedule automated channel analytics reports

-- Create scheduled_reports table
CREATE TABLE IF NOT EXISTS scheduled_reports (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    channel_id TEXT NOT NULL,
    channel_title TEXT NOT NULL,
    channel_thumbnail TEXT,
    frequency TEXT NOT NULL CHECK (frequency IN ('weekly', 'monthly')),
    enabled BOOLEAN DEFAULT true,
    last_sent TIMESTAMPTZ,
    next_send TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    -- Prevent duplicate reports for same channel/user/frequency
    UNIQUE(user_id, channel_id, frequency)
);

-- Create index for efficient querying of pending reports
CREATE INDEX IF NOT EXISTS idx_scheduled_reports_next_send
    ON scheduled_reports(next_send)
    WHERE enabled = true;

CREATE INDEX IF NOT EXISTS idx_scheduled_reports_user_id
    ON scheduled_reports(user_id);

-- Enable RLS
ALTER TABLE scheduled_reports ENABLE ROW LEVEL SECURITY;

-- Users can only see their own scheduled reports
CREATE POLICY "Users can view own scheduled reports"
    ON scheduled_reports
    FOR SELECT
    USING (auth.uid() = user_id);

-- Users can insert their own scheduled reports
CREATE POLICY "Users can create own scheduled reports"
    ON scheduled_reports
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Users can update their own scheduled reports
CREATE POLICY "Users can update own scheduled reports"
    ON scheduled_reports
    FOR UPDATE
    USING (auth.uid() = user_id);

-- Users can delete their own scheduled reports
CREATE POLICY "Users can delete own scheduled reports"
    ON scheduled_reports
    FOR DELETE
    USING (auth.uid() = user_id);

-- Function to calculate next send date based on frequency
CREATE OR REPLACE FUNCTION calculate_next_send_date(
    p_frequency TEXT,
    p_from_date TIMESTAMPTZ DEFAULT NOW()
)
RETURNS TIMESTAMPTZ
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_frequency = 'weekly' THEN
        RETURN p_from_date + INTERVAL '7 days';
    ELSIF p_frequency = 'monthly' THEN
        RETURN p_from_date + INTERVAL '1 month';
    ELSE
        RAISE EXCEPTION 'Invalid frequency: %', p_frequency;
    END IF;
END;
$$;

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_scheduled_reports_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_update_scheduled_reports_timestamp
    BEFORE UPDATE ON scheduled_reports
    FOR EACH ROW
    EXECUTE FUNCTION update_scheduled_reports_timestamp();

-- Table to track sent reports for auditing
CREATE TABLE IF NOT EXISTS sent_reports (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    scheduled_report_id UUID NOT NULL REFERENCES scheduled_reports(id) ON DELETE CASCADE,
    sent_at TIMESTAMPTZ DEFAULT NOW(),
    status TEXT NOT NULL CHECK (status IN ('success', 'failed')),
    error_message TEXT,
    report_data JSONB
);

CREATE INDEX IF NOT EXISTS idx_sent_reports_scheduled_id
    ON sent_reports(scheduled_report_id);

-- Enable RLS on sent_reports
ALTER TABLE sent_reports ENABLE ROW LEVEL SECURITY;

-- Users can view their own sent reports (via scheduled_reports)
CREATE POLICY "Users can view own sent reports"
    ON sent_reports
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM scheduled_reports sr
            WHERE sr.id = sent_reports.scheduled_report_id
            AND sr.user_id = auth.uid()
        )
    );

-- Function to get pending reports for Edge Function
-- This is called by the Edge Function with service role key
CREATE OR REPLACE FUNCTION get_pending_reports()
RETURNS TABLE (
    report_id UUID,
    user_id UUID,
    user_email TEXT,
    channel_id TEXT,
    channel_title TEXT,
    channel_thumbnail TEXT,
    frequency TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT
        sr.id as report_id,
        sr.user_id,
        au.email as user_email,
        sr.channel_id,
        sr.channel_title,
        sr.channel_thumbnail,
        sr.frequency
    FROM scheduled_reports sr
    JOIN auth.users au ON sr.user_id = au.id
    WHERE sr.enabled = true
    AND sr.next_send <= NOW();
END;
$$;

-- Function to mark report as sent and calculate next send date
CREATE OR REPLACE FUNCTION mark_report_sent(
    p_report_id UUID,
    p_success BOOLEAN,
    p_error_message TEXT DEFAULT NULL,
    p_report_data JSONB DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_frequency TEXT;
BEGIN
    -- Get the frequency
    SELECT frequency INTO v_frequency
    FROM scheduled_reports
    WHERE id = p_report_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Report not found: %', p_report_id;
    END IF;

    -- Insert sent report record
    INSERT INTO sent_reports (scheduled_report_id, status, error_message, report_data)
    VALUES (
        p_report_id,
        CASE WHEN p_success THEN 'success' ELSE 'failed' END,
        p_error_message,
        p_report_data
    );

    -- Update the scheduled report with new next_send date
    UPDATE scheduled_reports
    SET
        last_sent = NOW(),
        next_send = calculate_next_send_date(v_frequency)
    WHERE id = p_report_id;
END;
$$;

-- Add comment for documentation
COMMENT ON TABLE scheduled_reports IS 'Stores scheduled report configurations for VIP users';
COMMENT ON TABLE sent_reports IS 'Audit log of sent reports';

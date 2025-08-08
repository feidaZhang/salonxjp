-- ==============================================================================
-- Staff Breaks Table Migration - SalonX Database Schema
-- ==============================================================================
--
-- Adds staff_breaks table for scheduling break times as gray appointments
-- Integrates with existing staff_schedules table for complete schedule management
--
-- Features:
-- - Break times appear as gray blocks in calendar
-- - Multiple breaks per day allowed
-- - Default 30-minute duration
-- - Japanese break types (lunch, short, personal)
-- - RLS policies for multi-tenant isolation
-- - Proper indexing for performance
--
-- ==============================================================================

-- Create staff_breaks table
CREATE TABLE staff_breaks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  staff_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  duration INTEGER DEFAULT 30 CHECK (duration > 0 AND duration <= 480), -- Max 8 hours
  break_type TEXT DEFAULT 'short' CHECK (break_type IN ('lunch', 'short', 'personal')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  
  -- Ensure break times don't overlap for same staff on same day
  CONSTRAINT staff_breaks_no_overlap EXCLUDE USING gist (
    staff_id WITH =,
    date WITH =,
    tsrange(
      (date + start_time)::timestamp,
      (date + start_time + (duration || ' minutes')::interval)::timestamp
    ) WITH &&
  )
);

-- Create indexes for performance
CREATE INDEX idx_staff_breaks_salon_date ON staff_breaks(salon_id, date);
CREATE INDEX idx_staff_breaks_staff_date ON staff_breaks(staff_id, date);
CREATE INDEX idx_staff_breaks_time_range ON staff_breaks(staff_id, date, start_time);

-- Enable RLS
ALTER TABLE staff_breaks ENABLE ROW LEVEL SECURITY;

-- Create RLS policy for salon data isolation
CREATE POLICY "Salon data isolation" ON staff_breaks
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.salon_id = staff_breaks.salon_id
      AND users.id = auth.uid()
      AND users.is_active = true
    )
  );

-- Add trigger for updated_at timestamp (if we add that column later)
-- Note: staff_breaks doesn't have updated_at column as breaks are typically immutable once created

-- Add comment for documentation
COMMENT ON TABLE staff_breaks IS 'Staff break times - appears as gray appointments in calendar, blocks time slots completely';
COMMENT ON COLUMN staff_breaks.duration IS 'Break duration in minutes (default 30, max 480)';
COMMENT ON COLUMN staff_breaks.break_type IS 'Type of break: lunch (昼休み), short (小休憩), personal (私用休憩)';
COMMENT ON CONSTRAINT staff_breaks_no_overlap ON staff_breaks IS 'Prevents overlapping breaks for same staff on same day';

-- Grant permissions to authenticated users
GRANT ALL ON staff_breaks TO authenticated;

-- ==============================================================================
-- HELPER FUNCTIONS FOR BREAK MANAGEMENT
-- ==============================================================================

-- Function to check if break time conflicts with existing appointments
CREATE OR REPLACE FUNCTION check_break_appointment_conflict(
  p_staff_id UUID,
  p_date DATE,
  p_start_time TIME,
  p_duration INTEGER
) RETURNS BOOLEAN AS $$
DECLARE
  break_start TIMESTAMPTZ;
  break_end TIMESTAMPTZ;
  conflict_count INTEGER;
BEGIN
  -- Calculate break time range in salon timezone
  break_start := (p_date + p_start_time)::timestamp AT TIME ZONE 'Asia/Tokyo';
  break_end := break_start + (p_duration || ' minutes')::interval;
  
  -- Check for appointment conflicts
  SELECT COUNT(*) INTO conflict_count
  FROM appointments
  WHERE staff_id = p_staff_id
    AND status IN ('confirmed', 'completed')
    AND start_time < break_end
    AND end_time > break_start;
  
  RETURN conflict_count > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get staff availability considering breaks
CREATE OR REPLACE FUNCTION get_staff_availability_with_breaks(
  p_staff_id UUID,
  p_date DATE,
  p_time_slot TIME
) RETURNS BOOLEAN AS $$
DECLARE
  is_working BOOLEAN := false;
  is_on_break BOOLEAN := false;
  slot_time TIMESTAMPTZ;
BEGIN
  -- Check if staff is working on this date
  SELECT COALESCE(is_available, false) INTO is_working
  FROM staff_schedules
  WHERE staff_id = p_staff_id AND date = p_date;
  
  -- If not working, return false
  IF NOT is_working THEN
    RETURN false;
  END IF;
  
  -- Convert time slot to timestamp for comparison
  slot_time := (p_date + p_time_slot)::timestamp AT TIME ZONE 'Asia/Tokyo';
  
  -- Check if time slot conflicts with any breaks
  SELECT EXISTS(
    SELECT 1
    FROM staff_breaks
    WHERE staff_id = p_staff_id
      AND date = p_date
      AND slot_time >= (date + start_time)::timestamp AT TIME ZONE 'Asia/Tokyo'
      AND slot_time < (date + start_time + (duration || ' minutes')::interval)::timestamp AT TIME ZONE 'Asia/Tokyo'
  ) INTO is_on_break;
  
  -- Return true if working and not on break
  RETURN is_working AND NOT is_on_break;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions on functions
GRANT EXECUTE ON FUNCTION check_break_appointment_conflict(UUID, DATE, TIME, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION get_staff_availability_with_breaks(UUID, DATE, TIME) TO authenticated;

-- ==============================================================================
-- VALIDATION
-- ==============================================================================

-- Validate migration deployment
DO $$
DECLARE
  table_exists BOOLEAN;
  policy_exists BOOLEAN;
  function_exists BOOLEAN;
BEGIN
  -- Check if table was created
  SELECT EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'staff_breaks'
  ) INTO table_exists;
  
  -- Check if RLS policy was created
  SELECT EXISTS (
    SELECT FROM pg_policy 
    WHERE schemaname = 'public' 
    AND tablename = 'staff_breaks'
    AND policyname = 'Salon data isolation'
  ) INTO policy_exists;
  
  -- Check if helper functions were created
  SELECT EXISTS (
    SELECT FROM pg_proc 
    WHERE proname = 'check_break_appointment_conflict'
  ) INTO function_exists;
  
  -- Validation
  IF NOT table_exists THEN
    RAISE EXCEPTION 'staff_breaks table was not created';
  END IF;
  
  IF NOT policy_exists THEN
    RAISE EXCEPTION 'RLS policy for staff_breaks was not created';
  END IF;
  
  IF NOT function_exists THEN
    RAISE EXCEPTION 'Helper functions were not created';
  END IF;
  
  RAISE NOTICE '✅ Staff Breaks Table Migration Completed Successfully';
  RAISE NOTICE '📋 Table: staff_breaks, RLS Policy: ✓, Helper Functions: ✓';
END;
$$;

-- ==============================================================================
-- END OF MIGRATION
-- ==============================================================================
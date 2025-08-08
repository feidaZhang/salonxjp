-- Enhanced RLS Policies for Appointment Multi-Tenant Isolation
-- Real-time sync support with automatic salon_id filtering

-- Enhanced appointment RLS policies with real-time considerations
DROP POLICY IF EXISTS "Staff can view salon appointments" ON appointments;
DROP POLICY IF EXISTS "Staff can insert salon appointments" ON appointments;
DROP POLICY IF EXISTS "Staff can update salon appointments" ON appointments;
DROP POLICY IF EXISTS "Staff can delete salon appointments" ON appointments;

-- Enhanced appointment policies for real-time sync
CREATE POLICY "Real-time appointment select" ON appointments
  FOR SELECT USING (
    salon_id = auth.get_user_salon_id() AND
    deleted_at IS NULL
  );

CREATE POLICY "Real-time appointment insert" ON appointments
  FOR INSERT WITH CHECK (
    salon_id = auth.get_user_salon_id() AND
    EXISTS (
      SELECT 1 FROM staff 
      WHERE id = auth.uid()::text 
      AND salon_id = auth.get_user_salon_id()
      AND work_status = 'active'
      AND deleted_at IS NULL
    )
  );

CREATE POLICY "Real-time appointment update" ON appointments
  FOR UPDATE USING (
    salon_id = auth.get_user_salon_id()
  ) WITH CHECK (
    salon_id = auth.get_user_salon_id()
  );

CREATE POLICY "Real-time appointment delete" ON appointments
  FOR DELETE USING (
    salon_id = auth.get_user_salon_id() AND
    EXISTS (
      SELECT 1 FROM staff 
      WHERE id = auth.uid()::text 
      AND salon_id = auth.get_user_salon_id()
      AND position IN ('manager', 'owner')
      AND work_status = 'active'
    )
  );

-- Appointment services policies for real-time sync
DROP POLICY IF EXISTS "Staff can view appointment services" ON appointment_services;
DROP POLICY IF EXISTS "Staff can insert appointment services" ON appointment_services;
DROP POLICY IF EXISTS "Staff can update appointment services" ON appointment_services;
DROP POLICY IF EXISTS "Staff can delete appointment services" ON appointment_services;

CREATE POLICY "Real-time appointment services select" ON appointment_services
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM appointments a 
      WHERE a.id = appointment_services.appointment_id 
      AND a.salon_id = auth.get_user_salon_id()
      AND a.deleted_at IS NULL
    )
  );

CREATE POLICY "Real-time appointment services insert" ON appointment_services
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM appointments a 
      WHERE a.id = appointment_id 
      AND a.salon_id = auth.get_user_salon_id()
    )
  );

CREATE POLICY "Real-time appointment services update" ON appointment_services
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM appointments a 
      WHERE a.id = appointment_services.appointment_id 
      AND a.salon_id = auth.get_user_salon_id()
    )
  );

CREATE POLICY "Real-time appointment services delete" ON appointment_services
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM appointments a 
      WHERE a.id = appointment_services.appointment_id 
      AND a.salon_id = auth.get_user_salon_id()
    )
  );

-- Create function for appointment conflict detection
CREATE OR REPLACE FUNCTION check_appointment_conflict(
  p_staff_id TEXT,
  p_scheduled_at TIMESTAMP WITH TIME ZONE,
  p_duration_minutes INTEGER,
  p_appointment_id TEXT DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
  end_time TIMESTAMP WITH TIME ZONE;
  conflict_count INTEGER;
BEGIN
  end_time := p_scheduled_at + (p_duration_minutes || ' minutes')::INTERVAL;
  
  -- Check for overlapping appointments
  SELECT COUNT(*) INTO conflict_count
  FROM appointments
  WHERE staff_id = p_staff_id
    AND salon_id = auth.get_user_salon_id()
    AND deleted_at IS NULL
    AND status NOT IN ('cancelled', 'no_show')
    AND (p_appointment_id IS NULL OR id != p_appointment_id)
    AND (
      -- Appointment starts before our end time and ends after our start time
      scheduled_at < end_time AND
      (scheduled_at + (duration_minutes || ' minutes')::INTERVAL) > p_scheduled_at
    );
  
  RETURN conflict_count > 0;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Create trigger for automatic conflict detection
CREATE OR REPLACE FUNCTION prevent_appointment_conflicts()
RETURNS TRIGGER AS $$
BEGIN
  -- Only check for conflicts on INSERT and UPDATE of scheduling details
  IF (TG_OP = 'INSERT') OR 
     (TG_OP = 'UPDATE' AND (
       OLD.staff_id != NEW.staff_id OR 
       OLD.scheduled_at != NEW.scheduled_at OR 
       OLD.duration_minutes != NEW.duration_minutes
     )) THEN
    
    -- Skip conflict check for cancelled/completed appointments
    IF NEW.status IN ('cancelled', 'completed', 'no_show') THEN
      RETURN NEW;
    END IF;
    
    -- Check for conflicts
    IF check_appointment_conflict(
      NEW.staff_id,
      NEW.scheduled_at,
      NEW.duration_minutes,
      NEW.id
    ) THEN
      RAISE EXCEPTION 'Appointment conflict detected for staff % at %', 
        NEW.staff_id, NEW.scheduled_at
        USING ERRCODE = 'P0001', HINT = 'Double booking not allowed';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply conflict detection trigger
DROP TRIGGER IF EXISTS appointment_conflict_trigger ON appointments;
CREATE TRIGGER appointment_conflict_trigger
  BEFORE INSERT OR UPDATE ON appointments
  FOR EACH ROW
  EXECUTE FUNCTION prevent_appointment_conflicts();

-- Create function for real-time appointment validation
CREATE OR REPLACE FUNCTION validate_appointment_realtime()
RETURNS TRIGGER AS $$
BEGIN
  -- Ensure salon_id is always set from user context
  IF NEW.salon_id IS NULL THEN
    NEW.salon_id := auth.get_user_salon_id();
  END IF;
  
  -- Validate salon_id matches user's salon
  IF NEW.salon_id != auth.get_user_salon_id() THEN
    RAISE EXCEPTION 'Access denied: invalid salon context'
      USING ERRCODE = 'P0001';
  END IF;
  
  -- Validate staff belongs to salon
  IF NOT EXISTS (
    SELECT 1 FROM staff 
    WHERE id = NEW.staff_id 
    AND salon_id = NEW.salon_id
    AND work_status = 'active'
    AND deleted_at IS NULL
  ) THEN
    RAISE EXCEPTION 'Staff % does not belong to salon %', NEW.staff_id, NEW.salon_id
      USING ERRCODE = 'P0001';
  END IF;
  
  -- Validate client belongs to salon
  IF NOT EXISTS (
    SELECT 1 FROM clients 
    WHERE id = NEW.client_id 
    AND salon_id = NEW.salon_id
    AND deleted_at IS NULL
  ) THEN
    RAISE EXCEPTION 'Client % does not belong to salon %', NEW.client_id, NEW.salon_id
      USING ERRCODE = 'P0001';
  END IF;
  
  -- Set updated_at timestamp for sync tracking
  NEW.updated_at := NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply validation trigger
DROP TRIGGER IF EXISTS appointment_validation_trigger ON appointments;
CREATE TRIGGER appointment_validation_trigger
  BEFORE INSERT OR UPDATE ON appointments
  FOR EACH ROW
  EXECUTE FUNCTION validate_appointment_realtime();

-- Create indexes for optimal real-time query performance
CREATE INDEX IF NOT EXISTS idx_appointments_realtime_salon_date ON appointments(
  salon_id, 
  scheduled_at, 
  deleted_at
) WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_appointments_realtime_staff_date ON appointments(
  staff_id, 
  scheduled_at, 
  status,
  deleted_at
) WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_appointments_realtime_status ON appointments(
  salon_id, 
  status, 
  scheduled_at
) WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_appointments_realtime_updated ON appointments(
  salon_id,
  updated_at DESC
) WHERE deleted_at IS NULL;

-- Appointment services indexes
CREATE INDEX IF NOT EXISTS idx_appointment_services_realtime ON appointment_services(
  appointment_id,
  status,
  sort_order
);

-- Create view for appointment real-time synchronization
CREATE OR REPLACE VIEW appointments_realtime_view AS
SELECT 
  a.id,
  a.salon_id,
  a.client_id,
  a.staff_id,
  a.scheduled_at,
  a.duration_minutes,
  a.status,
  a.appointment_type,
  a.client_notes,
  a.staff_notes,
  a.confirmation_method,
  a.confirmed_at,
  a.confirmed_by,
  a.total_price,
  a.payment_status,
  a.created_at,
  a.updated_at,
  -- Client information
  c.family_name as client_family_name,
  c.given_name as client_given_name,
  c.display_name as client_display_name,
  c.phone as client_phone,
  -- Staff information
  s.family_name as staff_family_name,
  s.given_name as staff_given_name,
  s.display_name as staff_display_name,
  -- Appointment services (aggregated)
  COALESCE(
    json_agg(
      json_build_object(
        'id', asv.id,
        'service_id', asv.service_id,
        'service_name', srv.name,
        'duration_minutes', asv.duration_minutes,
        'price', asv.price,
        'status', asv.status,
        'sort_order', asv.sort_order
      ) ORDER BY asv.sort_order
    ) FILTER (WHERE asv.id IS NOT NULL),
    '[]'::json
  ) as services
FROM appointments a
JOIN clients c ON c.id = a.client_id AND c.salon_id = a.salon_id
JOIN staff s ON s.id = a.staff_id AND s.salon_id = a.salon_id
LEFT JOIN appointment_services asv ON asv.appointment_id = a.id
LEFT JOIN services srv ON srv.id = asv.service_id
WHERE a.salon_id = auth.get_user_salon_id()
  AND a.deleted_at IS NULL
GROUP BY 
  a.id, a.salon_id, a.client_id, a.staff_id, a.scheduled_at,
  a.duration_minutes, a.status, a.appointment_type, a.client_notes,
  a.staff_notes, a.confirmation_method, a.confirmed_at, a.confirmed_by,
  a.total_price, a.payment_status, a.created_at, a.updated_at,
  c.family_name, c.given_name, c.display_name, c.phone,
  s.family_name, s.given_name, s.display_name;

-- Enable RLS on the view
ALTER VIEW appointments_realtime_view OWNER TO postgres;
GRANT SELECT ON appointments_realtime_view TO authenticated;

-- Create function for getting appointment availability
CREATE OR REPLACE FUNCTION get_staff_availability(
  p_staff_id TEXT,
  p_date DATE,
  p_duration_minutes INTEGER DEFAULT 60,
  p_start_hour INTEGER DEFAULT 9,
  p_end_hour INTEGER DEFAULT 18,
  p_slot_interval INTEGER DEFAULT 30
)
RETURNS TABLE(
  slot_time TIMESTAMP WITH TIME ZONE,
  is_available BOOLEAN,
  conflicting_appointment_id TEXT
) AS $$
DECLARE
  slot_start TIMESTAMP WITH TIME ZONE;
  slot_end TIMESTAMP WITH TIME ZONE;
  day_start TIMESTAMP WITH TIME ZONE;
  day_end TIMESTAMP WITH TIME ZONE;
  current_slot TIMESTAMP WITH TIME ZONE;
  appointment_conflict TEXT;
BEGIN
  -- Set up day boundaries
  day_start := p_date + (p_start_hour || ' hours')::INTERVAL;
  day_end := p_date + (p_end_hour || ' hours')::INTERVAL;
  
  current_slot := day_start;
  
  WHILE current_slot < day_end LOOP
    slot_end := current_slot + (p_duration_minutes || ' minutes')::INTERVAL;
    
    -- Check if slot would extend past working hours
    IF slot_end > day_end THEN
      EXIT;
    END IF;
    
    -- Check for conflicts
    SELECT a.id INTO appointment_conflict
    FROM appointments a
    WHERE a.staff_id = p_staff_id
      AND a.salon_id = auth.get_user_salon_id()
      AND a.deleted_at IS NULL
      AND a.status NOT IN ('cancelled', 'no_show')
      AND (
        -- Appointment overlaps with our slot
        a.scheduled_at < slot_end AND
        (a.scheduled_at + (a.duration_minutes || ' minutes')::INTERVAL) > current_slot
      )
    LIMIT 1;
    
    -- Return the slot
    slot_time := current_slot;
    is_available := (appointment_conflict IS NULL);
    conflicting_appointment_id := appointment_conflict;
    
    RETURN NEXT;
    
    -- Move to next slot
    current_slot := current_slot + (p_slot_interval || ' minutes')::INTERVAL;
    appointment_conflict := NULL;
  END LOOP;
  
  RETURN;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Create function for appointment statistics
CREATE OR REPLACE FUNCTION get_appointment_stats(
  p_salon_id TEXT DEFAULT NULL,
  p_date_start DATE DEFAULT CURRENT_DATE,
  p_date_end DATE DEFAULT CURRENT_DATE
)
RETURNS TABLE(
  date DATE,
  total_appointments INTEGER,
  completed_appointments INTEGER,
  cancelled_appointments INTEGER,
  no_show_appointments INTEGER,
  pending_appointments INTEGER,
  total_revenue DECIMAL,
  average_appointment_value DECIMAL,
  staff_utilization DECIMAL
) AS $$
DECLARE
  target_salon_id TEXT;
BEGIN
  target_salon_id := COALESCE(p_salon_id, auth.get_user_salon_id());
  
  RETURN QUERY
  SELECT 
    d.date::DATE,
    COUNT(a.id)::INTEGER as total_appointments,
    COUNT(a.id) FILTER (WHERE a.status = 'completed')::INTEGER as completed_appointments,
    COUNT(a.id) FILTER (WHERE a.status = 'cancelled')::INTEGER as cancelled_appointments,
    COUNT(a.id) FILTER (WHERE a.status = 'no_show')::INTEGER as no_show_appointments,
    COUNT(a.id) FILTER (WHERE a.status IN ('scheduled', 'confirmed'))::INTEGER as pending_appointments,
    COALESCE(SUM(a.total_price) FILTER (WHERE a.status = 'completed'), 0) as total_revenue,
    COALESCE(AVG(a.total_price) FILTER (WHERE a.status = 'completed'), 0) as average_appointment_value,
    -- Calculate utilization as percentage of working hours used
    COALESCE(
      (SUM(a.duration_minutes) FILTER (WHERE a.status IN ('completed', 'in_progress')) / 
       (COUNT(DISTINCT a.staff_id) * 9 * 60.0)) * 100, 
      0
    ) as staff_utilization
  FROM generate_series(p_date_start, p_date_end, '1 day'::interval) d(date)
  LEFT JOIN appointments a ON 
    DATE(a.scheduled_at) = d.date::DATE 
    AND a.salon_id = target_salon_id
    AND a.deleted_at IS NULL
  GROUP BY d.date
  ORDER BY d.date;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Create function for real-time sync metadata
CREATE OR REPLACE FUNCTION update_appointment_sync_metadata()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert or update sync metadata for real-time tracking
  INSERT INTO sync_metadata (
    salon_id,
    table_name,
    record_id,
    last_synced_at,
    sync_version,
    created_at,
    updated_at
  )
  VALUES (
    NEW.salon_id,
    TG_TABLE_NAME,
    NEW.id,
    NOW(),
    1,
    NOW(),
    NOW()
  )
  ON CONFLICT (salon_id, table_name, record_id) 
  DO UPDATE SET
    last_synced_at = NOW(),
    sync_version = sync_metadata.sync_version + 1,
    updated_at = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply sync metadata trigger
DROP TRIGGER IF EXISTS appointment_sync_metadata_trigger ON appointments;
CREATE TRIGGER appointment_sync_metadata_trigger
  AFTER INSERT OR UPDATE OR DELETE ON appointments
  FOR EACH ROW
  EXECUTE FUNCTION update_appointment_sync_metadata();

-- Create sync conflict resolution function
CREATE OR REPLACE FUNCTION resolve_appointment_conflict(
  p_conflict_id TEXT,
  p_resolution_strategy TEXT, -- 'local', 'remote', 'merge'
  p_resolved_data JSONB
)
RETURNS BOOLEAN AS $$
DECLARE
  conflict_record RECORD;
  appointment_id TEXT;
BEGIN
  -- Get conflict details
  SELECT * INTO conflict_record
  FROM sync_conflicts
  WHERE id = p_conflict_id
    AND salon_id = auth.get_user_salon_id()
    AND status = 'pending';
    
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Conflict % not found or already resolved', p_conflict_id;
  END IF;
  
  appointment_id := conflict_record.record_id;
  
  -- Apply resolution based on strategy
  CASE p_resolution_strategy
    WHEN 'local' THEN
      -- Keep local version, update remote sync timestamp
      UPDATE appointments 
      SET updated_at = NOW()
      WHERE id = appointment_id 
        AND salon_id = auth.get_user_salon_id();
        
    WHEN 'remote' THEN
      -- Apply remote version to local
      UPDATE appointments SET
        status = (p_resolved_data->>'status')::TEXT,
        staff_notes = (p_resolved_data->>'staff_notes')::TEXT,
        client_notes = (p_resolved_data->>'client_notes')::TEXT,
        updated_at = NOW()
      WHERE id = appointment_id 
        AND salon_id = auth.get_user_salon_id();
        
    WHEN 'merge' THEN
      -- Apply merged data
      UPDATE appointments SET
        status = COALESCE((p_resolved_data->>'status')::TEXT, status),
        staff_notes = COALESCE((p_resolved_data->>'staff_notes')::TEXT, staff_notes),
        client_notes = COALESCE((p_resolved_data->>'client_notes')::TEXT, client_notes),
        confirmed_at = COALESCE((p_resolved_data->>'confirmed_at')::TIMESTAMP WITH TIME ZONE, confirmed_at),
        updated_at = NOW()
      WHERE id = appointment_id 
        AND salon_id = auth.get_user_salon_id();
        
    ELSE
      RAISE EXCEPTION 'Invalid resolution strategy: %', p_resolution_strategy;
  END CASE;
  
  -- Mark conflict as resolved
  UPDATE sync_conflicts
  SET 
    status = 'resolved',
    resolution_strategy = p_resolution_strategy,
    resolved_data = p_resolved_data,
    resolved_at = NOW()
  WHERE id = p_conflict_id;
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions for real-time functions
GRANT EXECUTE ON FUNCTION check_appointment_conflict(TEXT, TIMESTAMP WITH TIME ZONE, INTEGER, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION get_staff_availability(TEXT, DATE, INTEGER, INTEGER, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION get_appointment_stats(TEXT, DATE, DATE) TO authenticated;
GRANT EXECUTE ON FUNCTION resolve_appointment_conflict(TEXT, TEXT, JSONB) TO authenticated;

-- Comments for documentation
COMMENT ON FUNCTION check_appointment_conflict IS 'Checks for appointment time conflicts for a staff member';
COMMENT ON FUNCTION get_staff_availability IS 'Returns available time slots for a staff member on a given date';
COMMENT ON FUNCTION get_appointment_stats IS 'Returns appointment statistics for a date range';
COMMENT ON FUNCTION resolve_appointment_conflict IS 'Resolves sync conflicts for appointments';
COMMENT ON VIEW appointments_realtime_view IS 'Optimized view for real-time appointment synchronization';

-- Create notification trigger for real-time updates
CREATE OR REPLACE FUNCTION notify_appointment_change()
RETURNS TRIGGER AS $$
DECLARE
  notification_payload JSON;
BEGIN
  -- Build notification payload
  notification_payload := json_build_object(
    'table', TG_TABLE_NAME,
    'action', TG_OP,
    'salon_id', COALESCE(NEW.salon_id, OLD.salon_id),
    'record_id', COALESCE(NEW.id, OLD.id),
    'timestamp', EXTRACT(EPOCH FROM NOW())
  );
  
  -- Send notification on salon-specific channel
  PERFORM pg_notify(
    'appointment_changes_' || COALESCE(NEW.salon_id, OLD.salon_id),
    notification_payload::TEXT
  );
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply notification triggers
DROP TRIGGER IF EXISTS appointment_notify_trigger ON appointments;
CREATE TRIGGER appointment_notify_trigger
  AFTER INSERT OR UPDATE OR DELETE ON appointments
  FOR EACH ROW
  EXECUTE FUNCTION notify_appointment_change();

DROP TRIGGER IF EXISTS appointment_services_notify_trigger ON appointment_services;
CREATE TRIGGER appointment_services_notify_trigger
  AFTER INSERT OR UPDATE OR DELETE ON appointment_services
  FOR EACH ROW
  EXECUTE FUNCTION notify_appointment_change();
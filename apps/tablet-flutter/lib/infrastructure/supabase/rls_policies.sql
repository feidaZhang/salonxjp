-- SalonX POS Row Level Security (RLS) Policies
-- Multi-tenant isolation with salon_id based access control

-- Enable RLS on all tables
ALTER TABLE salon_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointment_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos_transaction_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_drawer_operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE end_of_day_reconciliations ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_time_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_performances ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_conflicts ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_metadata ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user's salon_id
CREATE OR REPLACE FUNCTION auth.get_user_salon_id()
RETURNS TEXT AS $$
  SELECT COALESCE(
    auth.jwt() ->> 'salon_id',
    (SELECT salon_id FROM user_profiles WHERE id = auth.uid())
  )
$$ LANGUAGE SQL STABLE;

-- Salon Profiles - Only salon owners can manage their own salon
CREATE POLICY "Salon owners can view own salon" ON salon_profiles
  FOR SELECT USING (
    auth.uid()::text = owner_id OR 
    id = auth.get_user_salon_id()
  );

CREATE POLICY "Salon owners can update own salon" ON salon_profiles
  FOR UPDATE USING (
    auth.uid()::text = owner_id
  );

CREATE POLICY "Users can create new salons" ON salon_profiles
  FOR INSERT WITH CHECK (
    auth.uid()::text = owner_id
  );

-- Staff - Staff can only access data from their salon
CREATE POLICY "Staff can view salon staff" ON staff
  FOR SELECT USING (salon_id = auth.get_user_salon_id());

CREATE POLICY "Managers can insert staff" ON staff
  FOR INSERT WITH CHECK (
    salon_id = auth.get_user_salon_id() AND
    EXISTS (
      SELECT 1 FROM staff 
      WHERE id = auth.uid()::text 
      AND salon_id = auth.get_user_salon_id()
      AND position IN ('manager', 'owner')
    )
  );

CREATE POLICY "Managers can update staff" ON staff
  FOR UPDATE USING (
    salon_id = auth.get_user_salon_id() AND
    (auth.uid()::text = id OR EXISTS (
      SELECT 1 FROM staff 
      WHERE id = auth.uid()::text 
      AND salon_id = auth.get_user_salon_id()
      AND position IN ('manager', 'owner')
    ))
  );

CREATE POLICY "Managers can delete staff" ON staff
  FOR DELETE USING (
    salon_id = auth.get_user_salon_id() AND
    EXISTS (
      SELECT 1 FROM staff 
      WHERE id = auth.uid()::text 
      AND salon_id = auth.get_user_salon_id()
      AND position IN ('manager', 'owner')
    )
  );

-- Clients - Staff can access salon's clients
CREATE POLICY "Staff can view salon clients" ON clients
  FOR SELECT USING (salon_id = auth.get_user_salon_id());

CREATE POLICY "Staff can insert salon clients" ON clients
  FOR INSERT WITH CHECK (salon_id = auth.get_user_salon_id());

CREATE POLICY "Staff can update salon clients" ON clients
  FOR UPDATE USING (salon_id = auth.get_user_salon_id());

CREATE POLICY "Staff can delete salon clients" ON clients
  FOR DELETE USING (salon_id = auth.get_user_salon_id());

-- Client Notes - Staff can access notes for salon clients
CREATE POLICY "Staff can view client notes" ON client_notes
  FOR SELECT USING (
    salon_id = auth.get_user_salon_id() AND
    EXISTS (SELECT 1 FROM clients WHERE id = client_notes.client_id AND salon_id = auth.get_user_salon_id())
  );

CREATE POLICY "Staff can insert client notes" ON client_notes
  FOR INSERT WITH CHECK (
    salon_id = auth.get_user_salon_id() AND
    EXISTS (SELECT 1 FROM clients WHERE id = client_id AND salon_id = auth.get_user_salon_id())
  );

CREATE POLICY "Staff can update own notes" ON client_notes
  FOR UPDATE USING (
    salon_id = auth.get_user_salon_id() AND
    staff_id = auth.uid()::text
  );

-- Client Photos - Staff can access photos for salon clients
CREATE POLICY "Staff can view client photos" ON client_photos
  FOR SELECT USING (
    salon_id = auth.get_user_salon_id() AND
    EXISTS (SELECT 1 FROM clients WHERE id = client_photos.client_id AND salon_id = auth.get_user_salon_id())
  );

CREATE POLICY "Staff can insert client photos" ON client_photos
  FOR INSERT WITH CHECK (
    salon_id = auth.get_user_salon_id() AND
    EXISTS (SELECT 1 FROM clients WHERE id = client_id AND salon_id = auth.get_user_salon_id())
  );

CREATE POLICY "Staff can update own photos" ON client_photos
  FOR UPDATE USING (
    salon_id = auth.get_user_salon_id() AND
    staff_id = auth.uid()::text
  );

CREATE POLICY "Staff can delete own photos" ON client_photos
  FOR DELETE USING (
    salon_id = auth.get_user_salon_id() AND
    staff_id = auth.uid()::text
  );

-- Appointments - Staff can access salon appointments
CREATE POLICY "Staff can view salon appointments" ON appointments
  FOR SELECT USING (salon_id = auth.get_user_salon_id());

CREATE POLICY "Staff can insert salon appointments" ON appointments
  FOR INSERT WITH CHECK (salon_id = auth.get_user_salon_id());

CREATE POLICY "Staff can update salon appointments" ON appointments
  FOR UPDATE USING (salon_id = auth.get_user_salon_id());

CREATE POLICY "Staff can delete salon appointments" ON appointments
  FOR DELETE USING (salon_id = auth.get_user_salon_id());

-- Appointment Services - Staff can access services for salon appointments
CREATE POLICY "Staff can view appointment services" ON appointment_services
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM appointments WHERE id = appointment_services.appointment_id AND salon_id = auth.get_user_salon_id())
  );

CREATE POLICY "Staff can insert appointment services" ON appointment_services
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM appointments WHERE id = appointment_id AND salon_id = auth.get_user_salon_id())
  );

CREATE POLICY "Staff can update appointment services" ON appointment_services
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM appointments WHERE id = appointment_services.appointment_id AND salon_id = auth.get_user_salon_id())
  );

CREATE POLICY "Staff can delete appointment services" ON appointment_services
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM appointments WHERE id = appointment_services.appointment_id AND salon_id = auth.get_user_salon_id())
  );

-- Services - Staff can access salon services
CREATE POLICY "Staff can view salon services" ON services
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM service_categories WHERE id = services.category_id AND salon_id = auth.get_user_salon_id())
  );

CREATE POLICY "Managers can manage services" ON services
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM service_categories sc
      JOIN staff s ON s.salon_id = sc.salon_id
      WHERE sc.id = services.category_id 
      AND s.id = auth.uid()::text
      AND s.position IN ('manager', 'owner')
    )
  );

-- Service Categories - Staff can access salon service categories
CREATE POLICY "Staff can view salon service categories" ON service_categories
  FOR SELECT USING (salon_id = auth.get_user_salon_id());

CREATE POLICY "Managers can manage service categories" ON service_categories
  FOR ALL USING (
    salon_id = auth.get_user_salon_id() AND
    EXISTS (
      SELECT 1 FROM staff 
      WHERE id = auth.uid()::text 
      AND salon_id = auth.get_user_salon_id()
      AND position IN ('manager', 'owner')
    )
  );

-- Inventory - Staff can access salon inventory
CREATE POLICY "Staff can view salon inventory" ON inventory
  FOR SELECT USING (salon_id = auth.get_user_salon_id());

CREATE POLICY "Staff can manage salon inventory" ON inventory
  FOR ALL USING (salon_id = auth.get_user_salon_id());

-- Inventory Movements - Staff can access salon inventory movements
CREATE POLICY "Staff can view inventory movements" ON inventory_movements
  FOR SELECT USING (salon_id = auth.get_user_salon_id());

CREATE POLICY "Staff can record inventory movements" ON inventory_movements
  FOR INSERT WITH CHECK (salon_id = auth.get_user_salon_id());

-- Suppliers - Staff can access salon suppliers
CREATE POLICY "Staff can view salon suppliers" ON suppliers
  FOR SELECT USING (salon_id = auth.get_user_salon_id());

CREATE POLICY "Managers can manage suppliers" ON suppliers
  FOR ALL USING (
    salon_id = auth.get_user_salon_id() AND
    EXISTS (
      SELECT 1 FROM staff 
      WHERE id = auth.uid()::text 
      AND salon_id = auth.get_user_salon_id()
      AND position IN ('manager', 'owner')
    )
  );

-- Purchase Orders - Staff can access salon purchase orders
CREATE POLICY "Staff can view purchase orders" ON purchase_orders
  FOR SELECT USING (salon_id = auth.get_user_salon_id());

CREATE POLICY "Managers can manage purchase orders" ON purchase_orders
  FOR ALL USING (
    salon_id = auth.get_user_salon_id() AND
    EXISTS (
      SELECT 1 FROM staff 
      WHERE id = auth.uid()::text 
      AND salon_id = auth.get_user_salon_id()
      AND position IN ('manager', 'owner')
    )
  );

-- Purchase Order Items - Staff can access items for salon purchase orders
CREATE POLICY "Staff can view purchase order items" ON purchase_order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM purchase_orders WHERE id = purchase_order_items.purchase_order_id AND salon_id = auth.get_user_salon_id())
  );

CREATE POLICY "Managers can manage purchase order items" ON purchase_order_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM purchase_orders po
      JOIN staff s ON s.salon_id = po.salon_id
      WHERE po.id = purchase_order_items.purchase_order_id
      AND s.id = auth.uid()::text
      AND s.position IN ('manager', 'owner')
    )
  );

-- POS Transactions - Staff can access salon transactions
CREATE POLICY "Staff can view salon transactions" ON pos_transactions
  FOR SELECT USING (salon_id = auth.get_user_salon_id());

CREATE POLICY "Staff can create salon transactions" ON pos_transactions
  FOR INSERT WITH CHECK (salon_id = auth.get_user_salon_id());

CREATE POLICY "Staff can update own transactions" ON pos_transactions
  FOR UPDATE USING (
    salon_id = auth.get_user_salon_id() AND
    staff_id = auth.uid()::text
  );

-- POS Transaction Items - Staff can access items for salon transactions
CREATE POLICY "Staff can view transaction items" ON pos_transaction_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM pos_transactions WHERE id = pos_transaction_items.transaction_id AND salon_id = auth.get_user_salon_id())
  );

CREATE POLICY "Staff can manage transaction items" ON pos_transaction_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM pos_transactions WHERE id = pos_transaction_items.transaction_id AND salon_id = auth.get_user_salon_id())
  );

-- Payment Details - Staff can access payments for salon transactions
CREATE POLICY "Staff can view payment details" ON payment_details
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM pos_transactions WHERE id = payment_details.transaction_id AND salon_id = auth.get_user_salon_id())
  );

CREATE POLICY "Staff can manage payment details" ON payment_details
  FOR ALL USING (
    EXISTS (SELECT 1 FROM pos_transactions WHERE id = payment_details.transaction_id AND salon_id = auth.get_user_salon_id())
  );

-- Cash Drawer Operations - Staff can access salon cash drawer operations
CREATE POLICY "Staff can view cash operations" ON cash_drawer_operations
  FOR SELECT USING (salon_id = auth.get_user_salon_id());

CREATE POLICY "Staff can record cash operations" ON cash_drawer_operations
  FOR INSERT WITH CHECK (
    salon_id = auth.get_user_salon_id() AND
    staff_id = auth.uid()::text
  );

-- End of Day Reconciliations - Staff can access salon reconciliations
CREATE POLICY "Staff can view reconciliations" ON end_of_day_reconciliations
  FOR SELECT USING (salon_id = auth.get_user_salon_id());

CREATE POLICY "Managers can manage reconciliations" ON end_of_day_reconciliations
  FOR ALL USING (
    salon_id = auth.get_user_salon_id() AND
    EXISTS (
      SELECT 1 FROM staff 
      WHERE id = auth.uid()::text 
      AND salon_id = auth.get_user_salon_id()
      AND position IN ('manager', 'owner')
    )
  );

-- Staff Schedules - Staff can view salon schedules
CREATE POLICY "Staff can view salon schedules" ON staff_schedules
  FOR SELECT USING (salon_id = auth.get_user_salon_id());

CREATE POLICY "Staff can view own schedule" ON staff_schedules
  FOR SELECT USING (staff_id = auth.uid()::text);

CREATE POLICY "Managers can manage schedules" ON staff_schedules
  FOR ALL USING (
    salon_id = auth.get_user_salon_id() AND
    EXISTS (
      SELECT 1 FROM staff 
      WHERE id = auth.uid()::text 
      AND salon_id = auth.get_user_salon_id()
      AND position IN ('manager', 'owner')
    )
  );

-- Staff Time Entries - Staff can access salon time entries
CREATE POLICY "Staff can view time entries" ON staff_time_entries
  FOR SELECT USING (salon_id = auth.get_user_salon_id());

CREATE POLICY "Staff can record own time" ON staff_time_entries
  FOR INSERT WITH CHECK (
    salon_id = auth.get_user_salon_id() AND
    staff_id = auth.uid()::text
  );

-- Staff Performances - Staff can view performance data
CREATE POLICY "Staff can view performance data" ON staff_performances
  FOR SELECT USING (salon_id = auth.get_user_salon_id());

CREATE POLICY "Staff can view own performance" ON staff_performances
  FOR SELECT USING (staff_id = auth.uid()::text);

CREATE POLICY "Managers can manage performance data" ON staff_performances
  FOR ALL USING (
    salon_id = auth.get_user_salon_id() AND
    EXISTS (
      SELECT 1 FROM staff 
      WHERE id = auth.uid()::text 
      AND salon_id = auth.get_user_salon_id()
      AND position IN ('manager', 'owner')
    )
  );

-- Sync Operations - Staff can access salon sync operations
CREATE POLICY "Staff can manage sync operations" ON sync_operations
  FOR ALL USING (salon_id = auth.get_user_salon_id());

-- Sync Conflicts - Staff can access salon sync conflicts
CREATE POLICY "Staff can manage sync conflicts" ON sync_conflicts
  FOR ALL USING (salon_id = auth.get_user_salon_id());

-- Sync Metadata - Staff can access salon sync metadata
CREATE POLICY "Staff can manage sync metadata" ON sync_metadata
  FOR ALL USING (salon_id = auth.get_user_salon_id());

-- Create indexes for performance optimization with RLS
CREATE INDEX IF NOT EXISTS idx_clients_salon_rls ON clients(salon_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_appointments_salon_date_rls ON appointments(salon_id, scheduled_at) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_staff_salon_status_rls ON staff(salon_id, work_status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_inventory_salon_status_rls ON inventory(salon_id, status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_pos_transactions_salon_date_rls ON pos_transactions(salon_id, transaction_date);
CREATE INDEX IF NOT EXISTS idx_sync_operations_salon_status_rls ON sync_operations(salon_id, status, priority DESC, created_at);

-- Create function to validate salon access
CREATE OR REPLACE FUNCTION validate_salon_access(target_salon_id TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN target_salon_id = auth.get_user_salon_id();
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Create function to check manager permissions
CREATE OR REPLACE FUNCTION is_salon_manager(check_salon_id TEXT DEFAULT NULL)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM staff 
    WHERE id = auth.uid()::text 
    AND salon_id = COALESCE(check_salon_id, auth.get_user_salon_id())
    AND position IN ('manager', 'owner')
    AND work_status = 'active'
    AND deleted_at IS NULL
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Create function to get staff permissions
CREATE OR REPLACE FUNCTION get_staff_permissions()
RETURNS JSONB AS $$
DECLARE
  staff_record RECORD;
BEGIN
  SELECT position, permissions INTO staff_record
  FROM staff 
  WHERE id = auth.uid()::text 
  AND salon_id = auth.get_user_salon_id()
  AND work_status = 'active'
  AND deleted_at IS NULL;
  
  IF NOT FOUND THEN
    RETURN '{}'::jsonb;
  END IF;
  
  RETURN COALESCE(staff_record.permissions::jsonb, '{}'::jsonb) || 
         jsonb_build_object('position', staff_record.position);
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Create trigger to auto-update salon_id from user context
CREATE OR REPLACE FUNCTION ensure_salon_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.salon_id IS NULL THEN
    NEW.salon_id := auth.get_user_salon_id();
  END IF;
  
  -- Validate that the salon_id matches user's salon
  IF NEW.salon_id != auth.get_user_salon_id() THEN
    RAISE EXCEPTION 'Access denied: salon_id mismatch';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply trigger to relevant tables
CREATE TRIGGER ensure_salon_id_trigger BEFORE INSERT ON clients 
  FOR EACH ROW EXECUTE FUNCTION ensure_salon_id();
  
CREATE TRIGGER ensure_salon_id_trigger BEFORE INSERT ON appointments 
  FOR EACH ROW EXECUTE FUNCTION ensure_salon_id();
  
CREATE TRIGGER ensure_salon_id_trigger BEFORE INSERT ON inventory 
  FOR EACH ROW EXECUTE FUNCTION ensure_salon_id();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Comment documentation
COMMENT ON FUNCTION auth.get_user_salon_id() IS 'Returns the salon_id for the current authenticated user';
COMMENT ON FUNCTION validate_salon_access(TEXT) IS 'Validates that the user has access to the specified salon';
COMMENT ON FUNCTION is_salon_manager(TEXT) IS 'Checks if the current user is a manager or owner of the specified salon';
COMMENT ON FUNCTION get_staff_permissions() IS 'Returns the permissions for the current staff member';

-- Create view for user profiles with salon information
CREATE OR REPLACE VIEW user_salon_profiles AS
SELECT 
  u.id as user_id,
  u.email,
  s.id as staff_id,
  s.salon_id,
  s.family_name,
  s.given_name,
  s.display_name,
  s.position,
  s.work_status,
  sp.name as salon_name,
  sp.status as salon_status
FROM auth.users u
LEFT JOIN staff s ON s.id = u.id::text AND s.deleted_at IS NULL
LEFT JOIN salon_profiles sp ON sp.id = s.salon_id
WHERE u.id = auth.uid();

COMMENT ON VIEW user_salon_profiles IS 'User profile information with salon context for RLS';
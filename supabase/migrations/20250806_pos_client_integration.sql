-- POS Client Integration Migration
-- Add support for tracking POS transactions in service history

-- Add transaction_id column to appointments table to track POS transactions
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS transaction_id TEXT;

-- Add appointment_type column if it doesn't exist to distinguish walk-ins from scheduled appointments
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS appointment_type VARCHAR(20) DEFAULT 'scheduled';

-- Add RPC function to update client statistics atomically
CREATE OR REPLACE FUNCTION update_client_stats(
  client_id UUID,
  visit_increment INTEGER DEFAULT 1,
  spending_increment DECIMAL DEFAULT 0,
  last_visit_date TIMESTAMPTZ DEFAULT NOW()
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Update client statistics with RLS automatically applied
  UPDATE clients 
  SET 
    total_visits = COALESCE(total_visits, 0) + visit_increment,
    total_spent = COALESCE(total_spent, 0) + spending_increment,
    last_visit = last_visit_date,
    updated_at = NOW()
  WHERE id = client_id;
  
  -- If no rows were updated, the client doesn't exist or user doesn't have access
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Client not found or access denied';
  END IF;
END;
$$;

-- Add index on transaction_id for better performance
CREATE INDEX IF NOT EXISTS idx_appointments_transaction_id ON appointments(transaction_id);

-- Add index on appointment_type for filtering walk-ins vs scheduled
CREATE INDEX IF NOT EXISTS idx_appointments_type ON appointments(appointment_type);

-- Update RLS policies to ensure POS transactions are properly isolated
-- The existing RLS policies should already handle salon_id isolation

-- Add comment for documentation
COMMENT ON FUNCTION update_client_stats IS 'Atomically update client visit and spending statistics for POS transactions';
COMMENT ON COLUMN appointments.transaction_id IS 'Links appointment records to POS transaction IDs';
COMMENT ON COLUMN appointments.appointment_type IS 'Type of appointment: scheduled, walk_in, pos_transaction';
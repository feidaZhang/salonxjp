-- ==============================================================================
-- Client Management Enhancements Migration
-- ==============================================================================
--
-- Enhances client management system with:
-- 1. Extended client fields (names, contacts, preferences)
-- 2. Client notes system for service history
-- 3. Client photos for before/after tracking
-- 4. Enhanced client statistics function
-- 5. Multi-tenant RLS policies for all new tables
--
-- ==============================================================================

-- ==============================================================================
-- 1. ALTER existing clients table with new fields
-- ==============================================================================

ALTER TABLE clients 
ADD COLUMN family_name TEXT,
ADD COLUMN given_name TEXT,
ADD COLUMN name_romaji TEXT,
ADD COLUMN line_id TEXT,
ADD COLUMN primary_staff_id UUID REFERENCES users(id),
ADD COLUMN preferences_allergies JSONB DEFAULT '{}';

-- Add index for primary staff lookup
CREATE INDEX idx_clients_primary_staff ON clients(primary_staff_id) WHERE primary_staff_id IS NOT NULL;

-- Add index for LINE ID lookup
CREATE INDEX idx_clients_line_id ON clients(line_id) WHERE line_id IS NOT NULL;

-- ==============================================================================
-- 2. Create client_notes table
-- ==============================================================================

CREATE TABLE client_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  note_type TEXT NOT NULL CHECK (note_type IN ('service', 'feedback', 'advice', 'general')),
  content TEXT NOT NULL,
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  author_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for efficient queries
CREATE INDEX idx_client_notes_salon_client ON client_notes(salon_id, client_id);
CREATE INDEX idx_client_notes_created_at ON client_notes(created_at DESC);
CREATE INDEX idx_client_notes_type ON client_notes(note_type);
CREATE INDEX idx_client_notes_author ON client_notes(author_id);

-- ==============================================================================
-- 3. Create client_photos table
-- ==============================================================================

CREATE TABLE client_photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
  photo_url TEXT NOT NULL,
  thumbnail_url TEXT,
  photo_type TEXT CHECK (photo_type IN ('before', 'after')),
  service_type TEXT,
  taken_date TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for efficient queries
CREATE INDEX idx_client_photos_salon_client ON client_photos(salon_id, client_id);
CREATE INDEX idx_client_photos_appointment ON client_photos(appointment_id) WHERE appointment_id IS NOT NULL;
CREATE INDEX idx_client_photos_taken_date ON client_photos(taken_date DESC);
CREATE INDEX idx_client_photos_type ON client_photos(photo_type) WHERE photo_type IS NOT NULL;

-- ==============================================================================
-- 4. Create enhanced client statistics function
-- ==============================================================================

CREATE OR REPLACE FUNCTION get_clients_with_stats(
  target_salon_id UUID DEFAULT NULL
)
RETURNS TABLE (
  -- Client fields
  id UUID,
  salon_id UUID,
  name TEXT,
  name_kana TEXT,
  family_name TEXT,
  given_name TEXT,
  name_romaji TEXT,
  phone TEXT,
  email TEXT,
  line_id TEXT,
  birthday DATE,
  gender TEXT,
  postal_code TEXT,
  address TEXT,
  notes TEXT,
  tags TEXT[],
  is_walk_in BOOLEAN,
  primary_staff_id UUID,
  preferences_allergies JSONB,
  settings JSONB,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  -- Statistics fields
  visit_count BIGINT,
  total_spent BIGINT,
  last_visit TIMESTAMPTZ,
  primary_staff_name TEXT
) 
LANGUAGE SQL STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    c.id,
    c.salon_id,
    c.name,
    c.name_kana,
    c.family_name,
    c.given_name,
    c.name_romaji,
    c.phone,
    c.email,
    c.line_id,
    c.birthday,
    c.gender,
    c.postal_code,
    c.address,
    c.notes,
    c.tags,
    c.is_walk_in,
    c.primary_staff_id,
    c.preferences_allergies,
    c.settings,
    c.created_at,
    c.updated_at,
    -- Statistics from completed transactions only
    COALESCE(stats.visit_count, 0) as visit_count,
    COALESCE(stats.total_spent, 0) as total_spent,
    stats.last_visit,
    u.name as primary_staff_name
  FROM clients c
  LEFT JOIN users u ON c.primary_staff_id = u.id
  LEFT JOIN (
    SELECT 
      t.client_id,
      COUNT(*) as visit_count,
      SUM(t.total_amount) as total_spent,
      MAX(a.start_time) as last_visit
    FROM transactions t
    LEFT JOIN appointments a ON t.appointment_id = a.id
    WHERE t.payment_status = 'completed'
      AND (target_salon_id IS NULL OR t.salon_id = target_salon_id)
    GROUP BY t.client_id
  ) stats ON c.id = stats.client_id
  WHERE (target_salon_id IS NULL OR c.salon_id = target_salon_id)
  ORDER BY c.updated_at DESC;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_clients_with_stats(UUID) TO authenticated;

-- ==============================================================================
-- 5. Enable RLS on new tables
-- ==============================================================================

-- Enable RLS
ALTER TABLE client_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_photos ENABLE ROW LEVEL SECURITY;

-- ==============================================================================
-- 6. RLS Policies for client_notes
-- ==============================================================================

-- Policy for client_notes - salon data isolation
CREATE POLICY "salon_data_isolation" ON client_notes
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

-- Additional policy for note authors
CREATE POLICY "note_author_access" ON client_notes
  FOR SELECT
  USING (
    salon_id = auth.get_salon_id() 
    AND auth.is_active_salon_user()
    AND (
      author_id = auth.uid() 
      OR EXISTS (
        SELECT 1 FROM users 
        WHERE id = auth.uid() 
        AND salon_id = client_notes.salon_id 
        AND role IN ('owner', 'manager')
      )
    )
  );

-- ==============================================================================
-- 7. RLS Policies for client_photos
-- ==============================================================================

-- Policy for client_photos - salon data isolation
CREATE POLICY "salon_data_isolation" ON client_photos
  FOR ALL 
  USING (salon_id = auth.get_salon_id() AND auth.is_active_salon_user());

-- Policy for photo management by staff roles
CREATE POLICY "staff_photo_management" ON client_photos
  FOR INSERT
  WITH CHECK (
    salon_id = auth.get_salon_id() 
    AND auth.is_active_salon_user()
    AND EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND salon_id = client_photos.salon_id 
      AND role IN ('owner', 'manager', 'staff')
    )
  );

-- ==============================================================================
-- 8. Add helpful comments and constraints
-- ==============================================================================

-- Add table comments
COMMENT ON TABLE client_notes IS 'Service notes, feedback, and advice for clients with multi-tenant isolation';
COMMENT ON TABLE client_photos IS 'Before/after photos and service documentation with multi-tenant isolation';

-- Add column comments for clarity
COMMENT ON COLUMN clients.family_name IS 'Japanese family name (surname) - separate from full name field';
COMMENT ON COLUMN clients.given_name IS 'Japanese given name (first name) - separate from full name field';
COMMENT ON COLUMN clients.name_romaji IS 'Romanized name for English correspondence';
COMMENT ON COLUMN clients.line_id IS 'LINE messenger ID for communication';
COMMENT ON COLUMN clients.primary_staff_id IS 'Primary staff member assigned to this client';
COMMENT ON COLUMN clients.preferences_allergies IS 'JSONB storage for client preferences and allergy information';

COMMENT ON COLUMN client_notes.note_type IS 'Type of note: service, feedback, advice, or general';
COMMENT ON COLUMN client_notes.author_name IS 'Cached author name for historical record keeping';

COMMENT ON COLUMN client_photos.photo_type IS 'Before or after service photo classification';
COMMENT ON COLUMN client_photos.service_type IS 'Type of service the photo relates to';
COMMENT ON COLUMN client_photos.taken_date IS 'When the photo was actually taken (may differ from created_at)';

-- Add constraint for photo URLs (basic validation)
ALTER TABLE client_photos ADD CONSTRAINT photo_url_not_empty 
  CHECK (char_length(photo_url) > 0);

-- Add constraint for note content (must not be empty)
ALTER TABLE client_notes ADD CONSTRAINT note_content_not_empty 
  CHECK (char_length(trim(content)) > 0);

-- ==============================================================================
-- 9. Performance optimizations
-- ==============================================================================

-- Add composite indexes for common query patterns
CREATE INDEX idx_client_notes_salon_type_date ON client_notes(salon_id, note_type, created_at DESC);
CREATE INDEX idx_client_photos_salon_type_date ON client_photos(salon_id, photo_type, taken_date DESC);

-- Add index for client search with new name fields
CREATE INDEX idx_clients_name_search ON clients USING gin (
  to_tsvector('japanese', coalesce(name, '') || ' ' || 
                          coalesce(name_kana, '') || ' ' || 
                          coalesce(family_name, '') || ' ' || 
                          coalesce(given_name, '') || ' ' ||
                          coalesce(name_romaji, ''))
);

-- ==============================================================================
-- Migration completed successfully
-- ==============================================================================
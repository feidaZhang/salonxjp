#!/usr/bin/env node
/**
 * SalonX Simple Database Setup Script
 *
 * Creates essential database tables to fix health check errors using direct SQL execution:
 * 1. "relation public.salon_profiles does not exist"
 * 2. "infinite recursion detected in policy for relation users"
 *
 * Uses direct Supabase REST API calls to execute SQL statements.
 */

require("dotenv").config({ path: ".env.local" });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("❌ Missing required environment variables:");
  console.error("   NEXT_PUBLIC_SUPABASE_URL:", !!SUPABASE_URL);
  console.error("   SUPABASE_SERVICE_ROLE_KEY:", !!SERVICE_ROLE_KEY);
  process.exit(1);
}

console.log("🚀 SalonX Simple Database Setup");
console.log("================================");
console.log(`📍 Target: ${SUPABASE_URL}`);
console.log("🔑 Using service role authentication\n");

/**
 * Execute SQL directly via Supabase SQL Editor API
 */
async function executeSQL(sql) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
        apikey: SERVICE_ROLE_KEY,
      },
      body: JSON.stringify({ sql }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return { error: `HTTP ${response.status}: ${errorText}` };
    }

    return { data: await response.json() };
  } catch (error) {
    return { error: error.message };
  }
}

/**
 * Test database connection using basic query
 */
async function testConnection() {
  console.log("🔍 Testing database connection...");

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
        apikey: SERVICE_ROLE_KEY,
      },
    });

    if (response.ok) {
      console.log("  ✅ Database connection successful");
      return true;
    } else {
      console.error(`  ❌ Connection failed: HTTP ${response.status}`);
      return false;
    }
  } catch (error) {
    console.error(`  ❌ Connection error: ${error.message}`);
    return false;
  }
}

/**
 * Create the missing salon_profiles table directly
 */
async function createSalonProfilesTable() {
  console.log("🏗️  Creating salon_profiles table...");

  // First create salons table if it doesn't exist
  const salonsTableSQL = `
    DO $$
    BEGIN
      -- Create salons table if it doesn't exist
      IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'salons') THEN
        CREATE TABLE salons (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          name TEXT NOT NULL,
          email TEXT,
          phone TEXT,
          address TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
        
        -- Enable RLS
        ALTER TABLE salons ENABLE ROW LEVEL SECURITY;
        
        -- Create a permissive policy for now (will be restricted later)
        CREATE POLICY "Allow all access" ON salons FOR ALL USING (true);
        
        RAISE NOTICE 'Created salons table';
      END IF;
    END
    $$;
  `;

  const { error: salonsError } = await executeSQL(salonsTableSQL);
  if (salonsError) {
    console.error(`  ❌ Error creating salons table: ${salonsError}`);
    return false;
  } else {
    console.log("  ✅ salons table ready");
  }

  // Create salon_profiles table
  const salonProfilesSQL = `
    DO $$
    BEGIN
      -- Create salon_profiles table if it doesn't exist
      IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'salon_profiles') THEN
        CREATE TABLE salon_profiles (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          salon_id UUID REFERENCES salons(id) ON DELETE CASCADE,
          name TEXT NOT NULL,
          description TEXT,
          logo_url TEXT,
          settings JSONB DEFAULT '{}',
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
        
        -- Enable RLS  
        ALTER TABLE salon_profiles ENABLE ROW LEVEL SECURITY;
        
        -- Create a permissive policy for now
        CREATE POLICY "Allow all access" ON salon_profiles FOR ALL USING (true);
        
        RAISE NOTICE 'Created salon_profiles table';
      END IF;
    END
    $$;
  `;

  const { error: profilesError } = await executeSQL(salonProfilesSQL);
  if (profilesError) {
    console.error(`  ❌ Error creating salon_profiles table: ${profilesError}`);
    return false;
  } else {
    console.log("  ✅ salon_profiles table created");
  }

  return true;
}

/**
 * Fix users table RLS policies to prevent recursion
 */
async function fixUsersTable() {
  console.log("👥 Fixing users table and RLS policies...");

  const fixUsersSQL = `
    DO $$
    BEGIN
      -- Create users table if it doesn't exist (simplified version)
      IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'users') THEN
        CREATE TABLE users (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          salon_id UUID,
          email TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          role TEXT DEFAULT 'staff',
          is_active BOOLEAN DEFAULT true,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
        
        RAISE NOTICE 'Created users table';
      END IF;

      -- Enable RLS on users table
      ALTER TABLE users ENABLE ROW LEVEL SECURITY;
      
      -- Drop any existing policies that might cause recursion
      DROP POLICY IF EXISTS "Users can view their own profile" ON users;
      DROP POLICY IF EXISTS "Users can update their own profile" ON users; 
      DROP POLICY IF EXISTS "Admin users can manage all users" ON users;
      DROP POLICY IF EXISTS "Users access" ON users;
      
      -- Create simple, non-recursive policy
      CREATE POLICY "Simple user access" ON users FOR ALL USING (
        auth.uid() = id OR auth.role() = 'service_role'
      );
      
      RAISE NOTICE 'Fixed users table RLS policies';
    END
    $$;
  `;

  const { error } = await executeSQL(fixUsersSQL);
  if (error) {
    console.error(`  ❌ Error fixing users table: ${error}`);
    return false;
  } else {
    console.log("  ✅ users table and RLS policies fixed");
  }

  return true;
}

/**
 * Insert basic test data
 */
async function insertTestData() {
  console.log("🌱 Inserting test data...");

  const testDataSQL = `
    DO $$
    BEGIN
      -- Insert test salon if it doesn't exist
      IF NOT EXISTS (SELECT FROM salons WHERE id = 'salon_dev_001') THEN
        INSERT INTO salons (id, name, email, phone, address) VALUES (
          'salon_dev_001',
          'サロンXデモ店', 
          'demo@salonx.dev',
          '03-1234-5678',
          '東京都渋谷区神宮前1-1-1'
        );
        
        RAISE NOTICE 'Inserted test salon';
      END IF;

      -- Insert salon profile if it doesn't exist  
      IF NOT EXISTS (SELECT FROM salon_profiles WHERE salon_id = 'salon_dev_001') THEN
        INSERT INTO salon_profiles (salon_id, name, description, settings) VALUES (
          'salon_dev_001',
          'サロンXデモ店',
          'Japanese beauty salon demo environment',
          '{"theme": "default", "locale": "ja-JP"}'::jsonb
        );
        
        RAISE NOTICE 'Inserted salon profile';
      END IF;
    END
    $$;
  `;

  const { error } = await executeSQL(testDataSQL);
  if (error) {
    console.error(`  ❌ Error inserting test data: ${error}`);
    return false;
  } else {
    console.log("  ✅ Test data inserted");
  }

  return true;
}

/**
 * Validate the setup by testing queries
 */
async function validateSetup() {
  console.log("🔍 Validating database setup...");

  // Test salon_profiles table (the one that was failing)
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/salon_profiles?select=id&limit=1`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
          apikey: SERVICE_ROLE_KEY,
        },
      },
    );

    if (response.ok) {
      console.log("  ✅ salon_profiles table query successful");
    } else {
      console.error(
        `  ❌ salon_profiles query failed: HTTP ${response.status}`,
      );
      return false;
    }
  } catch (error) {
    console.error(`  ❌ salon_profiles query error: ${error.message}`);
    return false;
  }

  // Test users table
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/users?select=id&limit=1`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
          apikey: SERVICE_ROLE_KEY,
        },
      },
    );

    if (response.ok) {
      console.log("  ✅ users table query successful");
    } else {
      console.error(`  ❌ users query failed: HTTP ${response.status}`);
      return false;
    }
  } catch (error) {
    console.error(`  ❌ users query error: ${error.message}`);
    return false;
  }

  console.log("\n🎉 Database setup validation: ALL PASSED");
  console.log("   Health check errors should now be resolved!");

  console.log("\n📋 Next steps:");
  console.log("   1. Run the admin app: npm run dev");
  console.log(
    "   2. Test health check: http://localhost:3000/api/health/detailed",
  );
  console.log("   3. Check for any remaining issues");

  return true;
}

/**
 * Main execution function
 */
async function main() {
  try {
    // Test connection first
    const connected = await testConnection();
    if (!connected) {
      console.error(
        "💥 Cannot connect to database. Please check your credentials.",
      );
      process.exit(1);
    }

    // Create the missing table
    const tablesCreated = await createSalonProfilesTable();
    if (!tablesCreated) {
      console.error("💥 Failed to create essential tables.");
      process.exit(1);
    }

    // Fix RLS recursion issues
    const rlsFixed = await fixUsersTable();
    if (!rlsFixed) {
      console.error("💥 Failed to fix RLS policies.");
      process.exit(1);
    }

    // Insert basic test data
    const dataInserted = await insertTestData();
    if (!dataInserted) {
      console.error(
        "⚠️  Warning: Could not insert test data, but continuing...",
      );
    }

    // Validate everything works
    const validated = await validateSetup();
    if (!validated) {
      console.error("💥 Validation failed.");
      process.exit(1);
    }

    console.log("\n✅ Database setup completed successfully!");
    console.log("   The health check should now pass.");
  } catch (error) {
    console.error("\n💥 Setup failed:", error.message);
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = { main };

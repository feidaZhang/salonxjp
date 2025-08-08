#!/usr/bin/env node
/**
 * SalonX Minimal Database Setup Script
 *
 * Creates the essential salon_profiles table using Supabase client library
 * to fix the health check error: "relation public.salon_profiles does not exist"
 */

const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("❌ Missing required environment variables:");
  console.error("   NEXT_PUBLIC_SUPABASE_URL:", !!SUPABASE_URL);
  console.error("   SUPABASE_SERVICE_ROLE_KEY:", !!SERVICE_ROLE_KEY);
  process.exit(1);
}

console.log("🚀 SalonX Minimal Database Setup");
console.log("=================================");
console.log(`📍 Target: ${SUPABASE_URL}`);
console.log("🔑 Using service role authentication\n");

// Create Supabase client with service role privileges
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

/**
 * Test basic database connection
 */
async function testConnection() {
  console.log("🔍 Testing database connection...");

  try {
    // Try a simple select on a system table
    const { data, error } = await supabase
      .from("information_schema.tables")
      .select("table_name")
      .eq("table_schema", "public")
      .limit(1);

    if (error) {
      console.error(`  ❌ Connection test failed: ${error.message}`);
      return false;
    } else {
      console.log("  ✅ Database connection successful");
      return true;
    }
  } catch (err) {
    console.error(`  ❌ Connection error: ${err.message}`);
    return false;
  }
}

/**
 * Create essential tables using direct table operations
 */
async function createEssentialTables() {
  console.log("🏗️  Creating essential tables...");

  // Create salons table first (basic structure)
  console.log("  📝 Creating salons table...");

  // Check if salons table exists by trying to select from it
  const { data: salonsExists, error: salonsCheckError } = await supabase
    .from("salons")
    .select("id")
    .limit(1);

  if (salonsCheckError && salonsCheckError.code === "PGRST116") {
    console.log("  ⚠️  salons table does not exist, will need manual creation");
    console.log(
      "  💡 Please run these SQL commands in your Supabase SQL editor:",
    );
    console.log(`
    -- Create salons table
    CREATE TABLE IF NOT EXISTS public.salons (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      address TEXT,
      settings JSONB DEFAULT '{}',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- Enable RLS
    ALTER TABLE public.salons ENABLE ROW LEVEL SECURITY;
    
    -- Create permissive policy for development
    CREATE POLICY "Allow all access for development" ON public.salons 
      FOR ALL USING (true);
    `);
  } else if (!salonsCheckError) {
    console.log("  ✅ salons table already exists");
  }

  // Check if salon_profiles table exists
  console.log("  📝 Checking salon_profiles table...");

  const { data: profilesExists, error: profilesCheckError } = await supabase
    .from("salon_profiles")
    .select("id")
    .limit(1);

  if (profilesCheckError && profilesCheckError.code === "PGRST116") {
    console.log(
      "  ⚠️  salon_profiles table does not exist - this is the main issue!",
    );
    console.log(
      "  💡 Please run these SQL commands in your Supabase SQL editor:",
    );
    console.log(`
    -- Create salon_profiles table
    CREATE TABLE IF NOT EXISTS public.salon_profiles (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      salon_id UUID REFERENCES public.salons(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      description TEXT,
      logo_url TEXT,
      theme_settings JSONB DEFAULT '{}',
      business_info JSONB DEFAULT '{}',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- Enable RLS
    ALTER TABLE public.salon_profiles ENABLE ROW LEVEL SECURITY;
    
    -- Create permissive policy for development  
    CREATE POLICY "Allow all access for development" ON public.salon_profiles 
      FOR ALL USING (true);
    `);

    console.log(
      "\n  🎯 CRITICAL: Run the above SQL in Supabase SQL editor first!",
    );
    console.log("     Then run this script again to insert test data.\n");

    return false;
  } else if (!profilesCheckError) {
    console.log("  ✅ salon_profiles table already exists");
    return true;
  } else {
    console.error(
      `  ❌ Error checking salon_profiles: ${profilesCheckError.message}`,
    );
    return false;
  }
}

/**
 * Insert basic test data
 */
async function insertTestData() {
  console.log("🌱 Inserting test data...");

  // Insert test salon
  console.log("  🏪 Creating test salon...");
  const { data: salon, error: salonError } = await supabase
    .from("salons")
    .upsert(
      [
        {
          id: "salon_dev_001",
          name: "サロンXデモ店",
          email: "demo@salonx.dev",
          phone: "03-1234-5678",
          address: "東京都渋谷区神宮前1-1-1",
          settings: {
            timezone: "Asia/Tokyo",
            currency: "JPY",
            tax_rate: 0.1,
            customer_term: "お客様",
          },
        },
      ],
      {
        onConflict: "id",
        ignoreDuplicates: false,
      },
    )
    .select();

  if (salonError) {
    console.error(`  ❌ Error creating test salon: ${salonError.message}`);
    return false;
  } else {
    console.log("  ✅ Test salon created/updated");
  }

  // Insert salon profile
  console.log("  👤 Creating salon profile...");
  const { data: profile, error: profileError } = await supabase
    .from("salon_profiles")
    .upsert(
      [
        {
          salon_id: "salon_dev_001",
          name: "サロンXデモ店",
          description: "Japanese beauty salon demo environment for development",
          theme_settings: {
            primary_color: "#6366f1",
            secondary_color: "#f59e0b",
            logo_position: "center",
          },
          business_info: {
            established: "2024-01-01",
            staff_count: 5,
            specialties: ["カット", "カラー", "パーマ", "トリートメント"],
            business_hours: {
              monday: { open: "09:00", close: "19:00" },
              tuesday: { open: "09:00", close: "19:00" },
              wednesday: { open: "09:00", close: "19:00" },
              thursday: { open: "09:00", close: "19:00" },
              friday: { open: "09:00", close: "19:00" },
              saturday: { open: "09:00", close: "18:00" },
              sunday: { closed: true },
            },
          },
        },
      ],
      {
        onConflict: "salon_id",
        ignoreDuplicates: false,
      },
    )
    .select();

  if (profileError) {
    console.error(`  ❌ Error creating salon profile: ${profileError.message}`);
    return false;
  } else {
    console.log("  ✅ Salon profile created/updated");
  }

  return true;
}

/**
 * Fix users table RLS policy recursion (if possible)
 */
async function checkUsersTable() {
  console.log("👥 Checking users table...");

  try {
    const { data, error } = await supabase.from("users").select("id").limit(1);

    if (error) {
      console.log(`  ⚠️  Users table issue: ${error.message}`);

      if (error.message.includes("infinite recursion")) {
        console.log(
          "  💡 To fix RLS recursion, run this SQL in Supabase SQL editor:",
        );
        console.log(`
    -- Fix users table RLS recursion
    ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
    
    -- Drop problematic policies
    DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
    DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
    DROP POLICY IF EXISTS "Admin users can manage all users" ON public.users;
    
    -- Re-enable RLS with simple policy
    ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
    
    CREATE POLICY "Simple user access" ON public.users 
      FOR ALL USING (
        auth.uid() = id OR 
        auth.role() = 'service_role' OR
        EXISTS (SELECT 1 FROM auth.users WHERE auth.users.id = auth.uid())
      );
    `);
        return false;
      }
    } else {
      console.log("  ✅ Users table accessible");
    }

    return true;
  } catch (err) {
    console.error(`  ❌ Users table error: ${err.message}`);
    return false;
  }
}

/**
 * Validate the setup by testing the health check query
 */
async function validateSetup() {
  console.log("🔍 Validating database setup...");

  // Test the specific query that was failing in the health check
  try {
    const { data, error } = await supabase
      .from("salon_profiles")
      .select("id")
      .limit(1);

    if (error) {
      console.error(`  ❌ salon_profiles validation failed: ${error.message}`);
      return false;
    } else {
      console.log("  ✅ salon_profiles health check query: WORKING");
      console.log(`  📊 Found ${data.length} salon profile(s)`);
    }
  } catch (err) {
    console.error(`  ❌ salon_profiles validation error: ${err.message}`);
    return false;
  }

  // Test users table (for recursion issue)
  try {
    const { data, error } = await supabase.from("users").select("id").limit(1);

    if (error) {
      if (error.message.includes("infinite recursion")) {
        console.error("  ❌ Users table still has RLS recursion issue");
        console.log("      Please apply the SQL fix shown above");
        return false;
      } else {
        console.log(`  ⚠️  Users table issue (non-critical): ${error.message}`);
      }
    } else {
      console.log("  ✅ Users table: accessible");
    }
  } catch (err) {
    console.log(`  ⚠️  Users table check failed: ${err.message}`);
  }

  return true;
}

/**
 * Main execution function
 */
async function main() {
  try {
    // Step 1: Test basic connection
    const connected = await testConnection();
    if (!connected) {
      console.error("💥 Cannot connect to database. Check your credentials.");
      process.exit(1);
    }

    // Step 2: Check/create essential tables
    const tablesReady = await createEssentialTables();
    if (!tablesReady) {
      console.log(
        "\n⏸️  Stopping here. Please run the SQL commands shown above first.",
      );
      console.log("   Then re-run this script to complete the setup.");
      process.exit(0);
    }

    // Step 3: Insert test data
    const dataInserted = await insertTestData();
    if (!dataInserted) {
      console.log("⚠️  Warning: Test data insertion failed, but continuing...");
    }

    // Step 4: Check users table issues
    const usersOk = await checkUsersTable();
    if (!usersOk) {
      console.log("⚠️  Users table has issues - see SQL fix above");
    }

    // Step 5: Final validation
    const validated = await validateSetup();
    if (!validated) {
      console.error("💥 Final validation failed");
      process.exit(1);
    }

    console.log("\n🎉 Database setup completed!");
    console.log("✅ The salon_profiles table health check should now pass.");

    console.log("\n📋 Next steps:");
    console.log("   1. Start the admin app: npm run dev");
    console.log(
      "   2. Test health check: http://localhost:3000/api/health/detailed",
    );
    console.log('   3. Look for "salon_profiles health check query: working"');
    console.log(
      "   4. If users table RLS recursion still occurs, apply the SQL fix shown above",
    );
  } catch (error) {
    console.error("\n💥 Setup failed:", error.message);
    console.error("Stack trace:", error.stack);
    process.exit(1);
  }
}

// Execute the script
if (require.main === module) {
  main();
}

module.exports = { main };

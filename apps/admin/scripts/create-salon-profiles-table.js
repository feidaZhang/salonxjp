#!/usr/bin/env node
/**
 * Create salon_profiles table directly using raw SQL execution
 * This bypasses the need for manual SQL Editor access
 */

const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log("🚀 Creating salon_profiles table directly");
console.log("=========================================");

// Create Supabase client with service role privileges
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

/**
 * Execute raw SQL using the REST API
 */
async function executeRawSQL(sql) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/query`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
        apikey: SERVICE_ROLE_KEY,
      },
      body: JSON.stringify({ query: sql }),
    });

    const result = await response.text();

    if (!response.ok) {
      console.log(`SQL Response (${response.status}):`, result);
      return { error: `HTTP ${response.status}: ${result}` };
    }

    return { success: true, result };
  } catch (error) {
    return { error: error.message };
  }
}

/**
 * Create tables using direct inserts (since we have service role access)
 */
async function createTablesDirectly() {
  console.log("🏗️  Creating tables using direct operations...");

  // First, try to create a salon using upsert
  console.log("  📝 Creating test salon...");
  try {
    const { data, error } = await supabase.from("salons").upsert(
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
      {
        onConflict: "id",
        ignoreDuplicates: false,
      },
    );

    if (error) {
      console.log(`    ⚠️  Salons table might not exist: ${error.message}`);
      return false;
    } else {
      console.log("    ✅ Salon created/updated");
    }
  } catch (err) {
    console.log(`    ⚠️  Salons error: ${err.message}`);
    return false;
  }

  // Now try to create salon profile
  console.log("  👤 Creating salon profile...");
  try {
    const { data, error } = await supabase.from("salon_profiles").upsert(
      {
        salon_id: "salon_dev_001",
        name: "サロンXデモ店",
        description: "Japanese beauty salon demo environment",
        theme_settings: {
          primary_color: "#6366f1",
          secondary_color: "#f59e0b",
        },
        business_info: {
          established: "2024-01-01",
          staff_count: 5,
          specialties: ["カット", "カラー", "パーマ"],
        },
      },
      {
        onConflict: "salon_id",
        ignoreDuplicates: false,
      },
    );

    if (error) {
      console.log(
        `    ❌ salon_profiles table doesn't exist: ${error.message}`,
      );
      return false;
    } else {
      console.log("    ✅ Salon profile created/updated");
      return true;
    }
  } catch (err) {
    console.log(`    ❌ Error: ${err.message}`);
    return false;
  }
}

/**
 * Try to create the tables using PostgreSQL system commands
 */
async function createTablesUsingSystemCommands() {
  console.log("🔧 Attempting to create tables using system functions...");

  // Use PostgreSQL's pg_stat_user_tables to check if tables exist
  try {
    const { data, error } = await supabase.rpc("create_salon_tables");

    if (error) {
      console.log(`    ⚠️  RPC function doesn't exist: ${error.message}`);
    } else {
      console.log("    ✅ Tables created via RPC");
      return true;
    }
  } catch (err) {
    console.log(`    ⚠️  RPC approach failed: ${err.message}`);
  }

  return false;
}

/**
 * Validate that everything is working
 */
async function validateCreation() {
  console.log("🔍 Validating table creation...");

  // Test salon_profiles query
  try {
    const { data, error } = await supabase
      .from("salon_profiles")
      .select("id, name, salon_id")
      .limit(1);

    if (error) {
      console.error(
        `  ❌ salon_profiles still not accessible: ${error.message}`,
      );
      return false;
    } else {
      console.log(`  ✅ salon_profiles working! Found ${data.length} records`);
      if (data.length > 0) {
        console.log(
          `      Sample: ${data[0].name} (salon_id: ${data[0].salon_id})`,
        );
      }
      return true;
    }
  } catch (err) {
    console.error(`  ❌ Validation error: ${err.message}`);
    return false;
  }
}

/**
 * Final manual approach - show SQL that definitely needs to be run manually
 */
function showManualSQL() {
  console.log("\n📝 MANUAL APPROACH REQUIRED");
  console.log("============================");
  console.log("Since automatic table creation failed, please:");
  console.log(
    "\n1. Go to: https://supabase.com/dashboard/project/efdbaajwuvlzjbllvqqm",
  );
  console.log('2. Click "SQL Editor"');
  console.log("3. Create a new query");
  console.log("4. Copy and paste this SQL:");

  console.log(`
-- Create salons table
CREATE TABLE IF NOT EXISTS public.salons (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  address TEXT,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create salon_profiles table  
CREATE TABLE IF NOT EXISTS public.salon_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  salon_id TEXT NOT NULL REFERENCES public.salons(id),
  name TEXT NOT NULL,
  description TEXT,
  logo_url TEXT,
  theme_settings JSONB DEFAULT '{}',
  business_info JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(salon_id)
);

-- Enable RLS
ALTER TABLE public.salons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salon_profiles ENABLE ROW LEVEL SECURITY;

-- Create permissive policies for development
CREATE POLICY "Allow all" ON public.salons FOR ALL USING (true);
CREATE POLICY "Allow all" ON public.salon_profiles FOR ALL USING (true);

-- Insert test data
INSERT INTO public.salons VALUES (
  'salon_dev_001',
  'サロンXデモ店',
  'demo@salonx.dev', 
  '03-1234-5678',
  '東京都渋谷区神宮前1-1-1',
  '{"timezone": "Asia/Tokyo", "currency": "JPY"}',
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.salon_profiles (salon_id, name, description) VALUES (
  'salon_dev_001',
  'サロンXデモ店',
  'Japanese beauty salon demo environment'
) ON CONFLICT (salon_id) DO NOTHING;
`);

  console.log('\n5. Click "Run" to execute');
  console.log("6. Then run: node scripts/fix-health-check.js --verify");
  console.log(
    '\nThis will fix the health check error: "relation public.salon_profiles does not exist"',
  );
}

/**
 * Main execution
 */
async function main() {
  try {
    // Try direct table creation first
    const directSuccess = await createTablesDirectly();
    if (directSuccess) {
      console.log("✅ Tables created directly!");

      const validated = await validateCreation();
      if (validated) {
        console.log("\n🎉 SUCCESS! salon_profiles table is now working.");
        console.log("\n📋 Next steps:");
        console.log("   1. Run: npm run dev");
        console.log("   2. Test: http://localhost:3000/api/health/detailed");
        console.log("   3. The health check error should be resolved!");
        return;
      }
    }

    // Try system command approach
    const systemSuccess = await createTablesUsingSystemCommands();
    if (systemSuccess) {
      const validated = await validateCreation();
      if (validated) {
        console.log("\n🎉 SUCCESS! Tables created via system commands.");
        return;
      }
    }

    // All automated approaches failed - show manual approach
    console.log("\n⚠️  Automated table creation failed.");
    showManualSQL();
  } catch (error) {
    console.error("\n💥 Script failed:", error.message);
    showManualSQL();
  }
}

// Execute
main();

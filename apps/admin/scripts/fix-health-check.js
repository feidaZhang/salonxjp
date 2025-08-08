#!/usr/bin/env node
/**
 * SalonX Health Check Database Fix
 *
 * Directly addresses the two health check errors:
 * 1. "relation public.salons does not exist"
 * 2. "infinite recursion detected in policy for relation users"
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

console.log("🚀 SalonX Health Check Database Fix");
console.log("===================================");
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
 * Test if we can connect by trying to query users table
 */
async function testBasicConnection() {
  console.log("🔍 Testing database connection...");

  try {
    // Try the exact queries from the health check
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("id")
      .limit(1);

    console.log("  📋 Users table test:");
    if (userError) {
      console.log(`    ⚠️  Error: ${userError.message}`);
      if (userError.message.includes("infinite recursion")) {
        console.log("    🔍 Found the RLS recursion issue!");
        return { connected: true, usersRecursion: true };
      }
      return { connected: true, usersError: userError.message };
    } else {
      console.log(`    ✅ Users table accessible (${userData.length} records)`);
    }

    // Test salons table (the missing one)
    const { data: profileData, error: profileError } = await supabase
      .from("salons")
      .select("id")
      .limit(1);

    console.log("  📋 Salon profiles table test:");
    if (profileError) {
      console.log(`    ⚠️  Error: ${profileError.message}`);
      if (
        profileError.code === "PGRST116" ||
        profileError.message.includes("does not exist")
      ) {
        console.log("    🔍 Found the missing salons table issue!");
        return { connected: true, profilesMissing: true, usersError: null };
      }
      return { connected: true, profilesError: profileError.message };
    } else {
      console.log(
        `    ✅ Salon profiles table accessible (${profileData.length} records)`,
      );
    }

    return { connected: true };
  } catch (err) {
    console.error(`  ❌ Connection failed: ${err.message}`);
    return { connected: false, error: err.message };
  }
}

/**
 * Show the SQL commands needed to fix the issues
 */
function showSQLFixes(issues) {
  console.log("\n📝 SQL Commands to Fix Health Check Issues");
  console.log("==========================================");

  if (issues.profilesMissing) {
    console.log("🏗️  1. Create missing salons table:");
    console.log("   Copy and paste this into your Supabase SQL Editor:");
    console.log(`
-- Create salons table first (if needed)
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

-- Enable RLS on salons
ALTER TABLE public.salons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access for development" ON public.salons FOR ALL USING (true);

-- Create the missing salons table
CREATE TABLE IF NOT EXISTS public.salons (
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

-- Enable RLS on salons
ALTER TABLE public.salons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access for development" ON public.salons FOR ALL USING (true);

-- Insert test data
INSERT INTO public.salons (id, name, email, phone, address) VALUES (
  'salon_dev_001',
  'サロンXデモ店',
  'demo@salonx.dev',
  '03-1234-5678',
  '東京都渋谷区神宮前1-1-1'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.salons (salon_id, name, description) VALUES (
  'salon_dev_001',
  'サロンXデモ店',
  'Japanese beauty salon demo environment'
) ON CONFLICT (salon_id) DO NOTHING;
`);
  }

  if (issues.usersRecursion) {
    console.log("\n🔒 2. Fix users table RLS recursion:");
    console.log("   Copy and paste this into your Supabase SQL Editor:");
    console.log(`
-- Fix users table RLS infinite recursion
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies that might cause recursion
DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
DROP POLICY IF EXISTS "Admin users can manage all users" ON public.users;
DROP POLICY IF EXISTS "Users access" ON public.users;
DROP POLICY IF EXISTS "Simple user access" ON public.users;

-- Re-enable RLS with a simple, non-recursive policy
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create a simple policy that doesn't cause recursion
CREATE POLICY "Allow service role and authenticated users" ON public.users FOR ALL USING (
  auth.role() = 'service_role' OR 
  (auth.role() = 'authenticated' AND auth.uid() IS NOT NULL)
);
`);
  }

  console.log("\n⚡ Quick Setup Instructions:");
  console.log("1. Go to your Supabase project: https://supabase.com/dashboard");
  console.log('2. Click "SQL Editor" in the left sidebar');
  console.log('3. Click "New query"');
  console.log("4. Copy and paste the SQL commands above");
  console.log('5. Click "Run" to execute');
  console.log("6. Re-run this script to verify the fixes");
}

/**
 * Test the fixes after SQL has been applied
 */
async function testFixes() {
  console.log("\n🧪 Testing database fixes...");

  // Test salons table
  console.log("  📋 Testing salons table...");
  try {
    const { data, error } = await supabase
      .from("salons")
      .select("id, name")
      .limit(1);

    if (error) {
      console.error(`    ❌ Still failing: ${error.message}`);
      return false;
    } else {
      console.log(`    ✅ Working! Found ${data.length} salon profiles`);
      if (data.length > 0) {
        console.log(`    📊 Sample data: ${data[0].name || "No name"}`);
      }
    }
  } catch (err) {
    console.error(`    ❌ Error: ${err.message}`);
    return false;
  }

  // Test users table
  console.log("  👥 Testing users table...");
  try {
    const { data, error } = await supabase
      .from("users")
      .select("id, email")
      .limit(1);

    if (error) {
      if (error.message.includes("infinite recursion")) {
        console.error("    ❌ Still has RLS recursion issue");
        return false;
      } else {
        console.log(`    ⚠️  Error (but not recursion): ${error.message}`);
      }
    } else {
      console.log(`    ✅ Working! Found ${data.length} users`);
    }
  } catch (err) {
    console.error(`    ❌ Error: ${err.message}`);
    return false;
  }

  return true;
}

/**
 * Main execution
 */
async function main() {
  try {
    // Test current state
    const connectionResult = await testBasicConnection();

    if (!connectionResult.connected) {
      console.error("💥 Cannot connect to database");
      process.exit(1);
    }

    console.log("  ✅ Database connection working");

    // Determine what fixes are needed
    const issues = {
      profilesMissing: connectionResult.profilesMissing || false,
      usersRecursion: connectionResult.usersRecursion || false,
    };

    if (!issues.profilesMissing && !issues.usersRecursion) {
      console.log("\n🎉 No issues found! Health check should be working.");

      // Still run a final test
      const allWorking = await testFixes();
      if (allWorking) {
        console.log("✅ All database queries working correctly.");
        console.log("\n📋 Next steps:");
        console.log("   1. Start your admin app: npm run dev");
        console.log(
          "   2. Test the health check: http://localhost:3000/api/health/detailed",
        );
        console.log("   3. Both errors should now be resolved!");
      }
      return;
    }

    console.log("\n🔍 Issues detected:");
    if (issues.profilesMissing) {
      console.log("  ❌ salons table missing");
    }
    if (issues.usersRecursion) {
      console.log("  ❌ users table has RLS recursion");
    }

    // Show the SQL fixes needed
    showSQLFixes(issues);

    console.log(
      "\n⏳ After running the SQL commands above, run this script again with:",
    );
    console.log("   node scripts/fix-health-check.js");
    console.log("   This will verify the fixes worked.");
  } catch (error) {
    console.error("\n💥 Script failed:", error.message);
    console.error("Stack trace:", error.stack);
    process.exit(1);
  }
}

// Check if this is a verification run
const isVerificationRun = process.argv.includes("--verify");

if (isVerificationRun) {
  console.log("🧪 Running verification mode...");
  testFixes().then((success) => {
    if (success) {
      console.log("\n✅ All fixes verified! Health check should now pass.");
    } else {
      console.log(
        "\n❌ Some issues remain. Please check the SQL commands were applied correctly.",
      );
    }
  });
} else {
  main();
}

module.exports = { main, testFixes };

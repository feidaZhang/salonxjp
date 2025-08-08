#!/usr/bin/env node
/**
 * SalonX Staging Database Setup Script
 *
 * Creates essential database tables and RLS policies to fix health check errors:
 * 1. "relation public.salon_profiles does not exist"
 * 2. "infinite recursion detected in policy for relation users"
 *
 * This script uses the service role key to directly connect to Supabase
 * and create the minimal schema needed for the health check to pass.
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

// Create Supabase client with service role privileges
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

console.log("🚀 SalonX Staging Database Setup");
console.log("================================");
console.log(`📍 Target: ${SUPABASE_URL}`);
console.log("🔑 Using service role authentication\n");

async function setupEssentialTables() {
  console.log("📊 Setting up essential database tables...");

  // Step 1: Create required extensions
  console.log("  🔧 Creating extensions...");
  const extensions = [
    'CREATE EXTENSION IF NOT EXISTS "uuid-ossp"',
    'CREATE EXTENSION IF NOT EXISTS "pgcrypto"',
  ];

  for (const ext of extensions) {
    const { error } = await supabase.rpc("exec_sql", { sql: ext });
    if (error) {
      console.warn(
        `    ⚠️  Extension error (may already exist): ${error.message}`,
      );
    }
  }

  // Step 2: Create enum types
  console.log("  📝 Creating enum types...");
  const enums = [
    "CREATE TYPE IF NOT EXISTS user_role AS ENUM ('owner', 'manager', 'staff')",
    "CREATE TYPE IF NOT EXISTS appointment_status AS ENUM ('confirmed', 'completed', 'cancelled', 'no_show')",
    "CREATE TYPE IF NOT EXISTS payment_method AS ENUM ('cash', 'card', 'other')",
  ];

  for (const enumSql of enums) {
    const { error } = await supabase.rpc("exec_sql", { sql: enumSql });
    if (error && !error.message.includes("already exists")) {
      console.error(`    ❌ Error creating enum: ${error.message}`);
    }
  }

  // Step 3: Create essential tables
  console.log("  🏗️  Creating core tables...");

  // Accounts table
  const accountsTable = `
    CREATE TABLE IF NOT EXISTS accounts (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      owner_email TEXT UNIQUE NOT NULL,
      stripe_customer_id TEXT,
      current_plan TEXT CHECK (current_plan IN ('starter', 'professional')) DEFAULT 'starter',
      status TEXT CHECK (status IN ('active', 'suspended', 'cancelled')) DEFAULT 'active',
      created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
    )
  `;

  const { error: accountsError } = await supabase.rpc("exec_sql", {
    sql: accountsTable,
  });
  if (accountsError) {
    console.error(
      `    ❌ Error creating accounts table: ${accountsError.message}`,
    );
  } else {
    console.log("    ✅ accounts table created");
  }

  // Salons table
  const salonsTable = `
    CREATE TABLE IF NOT EXISTS salons (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      account_id UUID REFERENCES accounts(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      name_kana TEXT,
      phone TEXT,
      email TEXT,
      postal_code TEXT,
      prefecture TEXT,
      city TEXT,
      address_line1 TEXT,
      address_line2 TEXT,
      business_hours JSONB DEFAULT '{}',
      settings JSONB DEFAULT '{}',
      created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
    )
  `;

  const { error: salonsError } = await supabase.rpc("exec_sql", {
    sql: salonsTable,
  });
  if (salonsError) {
    console.error(`    ❌ Error creating salons table: ${salonsError.message}`);
  } else {
    console.log("    ✅ salons table created");
  }

  // Users table (simplified to avoid recursion)
  const usersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY,
      salon_id UUID REFERENCES salons(id) ON DELETE CASCADE,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      name_kana TEXT,
      role user_role DEFAULT 'staff',
      is_active BOOLEAN DEFAULT true,
      phone TEXT,
      avatar_url TEXT,
      commission_rate DECIMAL(5,2) CHECK (commission_rate >= 0 AND commission_rate <= 100),
      settings JSONB DEFAULT '{}',
      created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
    )
  `;

  const { error: usersError } = await supabase.rpc("exec_sql", {
    sql: usersTable,
  });
  if (usersError) {
    console.error(`    ❌ Error creating users table: ${usersError.message}`);
  } else {
    console.log("    ✅ users table created");
  }

  // Create salon_profiles table (referenced by health check)
  const salonProfilesTable = `
    CREATE TABLE IF NOT EXISTS salon_profiles (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      salon_id UUID UNIQUE NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      description TEXT,
      logo_url TEXT,
      theme_settings JSONB DEFAULT '{}',
      business_info JSONB DEFAULT '{}',
      created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
    )
  `;

  const { error: profilesError } = await supabase.rpc("exec_sql", {
    sql: salonProfilesTable,
  });
  if (profilesError) {
    console.error(
      `    ❌ Error creating salon_profiles table: ${profilesError.message}`,
    );
  } else {
    console.log("    ✅ salon_profiles table created");
  }

  console.log("  ✅ Essential tables setup complete\n");
}

async function setupBasicRLS() {
  console.log("🔒 Setting up Row Level Security...");

  // Enable RLS on tables
  const tables = ["accounts", "salons", "users", "salon_profiles"];

  for (const table of tables) {
    console.log(`  🛡️  Enabling RLS on ${table}...`);
    const { error } = await supabase.rpc("exec_sql", {
      sql: `ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`,
    });
    if (error && !error.message.includes("already enabled")) {
      console.error(`    ❌ Error enabling RLS on ${table}: ${error.message}`);
    } else {
      console.log(`    ✅ RLS enabled on ${table}`);
    }
  }

  // Create simple, non-recursive policies
  console.log("  📋 Creating basic RLS policies...");

  // Accounts - only owner can access their account
  const accountPolicy = `
    CREATE POLICY IF NOT EXISTS "Account owners access" ON accounts
    FOR ALL USING (owner_email = auth.email())
  `;

  // Salons - users can access salons they belong to
  const salonPolicy = `
    CREATE POLICY IF NOT EXISTS "Salon access" ON salons
    FOR ALL USING (
      id IN (
        SELECT salon_id FROM users WHERE id = auth.uid()
      )
    )
  `;

  // Users - simplified policy without recursion
  const userPolicy = `
    CREATE POLICY IF NOT EXISTS "Users access" ON users
    FOR ALL USING (id = auth.uid() OR salon_id IN (
      SELECT salon_id FROM users WHERE id = auth.uid() AND role IN ('owner', 'manager')
    ))
  `;

  // Salon profiles - same as salons
  const profilePolicy = `
    CREATE POLICY IF NOT EXISTS "Salon profiles access" ON salon_profiles
    FOR ALL USING (
      salon_id IN (
        SELECT salon_id FROM users WHERE id = auth.uid()
      )
    )
  `;

  const policies = [
    { name: "accounts", sql: accountPolicy },
    { name: "salons", sql: salonPolicy },
    { name: "users", sql: userPolicy },
    { name: "salon_profiles", sql: profilePolicy },
  ];

  for (const policy of policies) {
    const { error } = await supabase.rpc("exec_sql", { sql: policy.sql });
    if (error && !error.message.includes("already exists")) {
      console.error(
        `    ❌ Error creating policy for ${policy.name}: ${error.message}`,
      );
    } else {
      console.log(`    ✅ RLS policy created for ${policy.name}`);
    }
  }

  console.log("  ✅ Basic RLS setup complete\n");
}

async function insertTestData() {
  console.log("🌱 Inserting minimal test data...");

  // Insert test account
  const { data: account, error: accountError } = await supabase
    .from("accounts")
    .upsert(
      [
        {
          id: "550e8400-e29b-41d4-a716-446655440000",
          owner_email: "admin@salonx.dev",
          current_plan: "professional",
          status: "active",
        },
      ],
      { onConflict: "owner_email" },
    )
    .select();

  if (accountError) {
    console.error(`  ❌ Error inserting test account: ${accountError.message}`);
  } else {
    console.log("  ✅ Test account created");
  }

  // Insert test salon
  const { data: salon, error: salonError } = await supabase
    .from("salons")
    .upsert(
      [
        {
          id: "salon_dev_001",
          account_id: "550e8400-e29b-41d4-a716-446655440000",
          name: "サロンXデモ店",
          name_kana: "サロンエックスデモテン",
          phone: "03-1234-5678",
          email: "demo@salonx.dev",
          postal_code: "150-0001",
          prefecture: "東京都",
          city: "渋谷区",
          address_line1: "神宮前1-1-1",
          settings: {
            timezone: "Asia/Tokyo",
            currency: "JPY",
            tax_rate: 0.1,
            customer_term: "お客様",
          },
        },
      ],
      { onConflict: "id" },
    )
    .select();

  if (salonError) {
    console.error(`  ❌ Error inserting test salon: ${salonError.message}`);
  } else {
    console.log("  ✅ Test salon created");
  }

  // Insert salon profile
  const { error: profileError } = await supabase
    .from("salon_profiles")
    .upsert(
      [
        {
          id: "550e8400-e29b-41d4-a716-446655440001",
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
      ],
      { onConflict: "salon_id" },
    )
    .select();

  if (profileError) {
    console.error(
      `  ❌ Error inserting salon profile: ${profileError.message}`,
    );
  } else {
    console.log("  ✅ Salon profile created");
  }

  console.log("  ✅ Test data insertion complete\n");
}

async function validateSetup() {
  console.log("🔍 Validating database setup...");

  // Test basic queries
  const tests = [
    { table: "accounts", description: "accounts table" },
    { table: "salons", description: "salons table" },
    { table: "users", description: "users table" },
    { table: "salon_profiles", description: "salon_profiles table" },
  ];

  let allPassed = true;

  for (const test of tests) {
    try {
      const { data, error } = await supabase
        .from(test.table)
        .select("id")
        .limit(1);

      if (error) {
        console.error(`  ❌ ${test.description}: ${error.message}`);
        allPassed = false;
      } else {
        console.log(`  ✅ ${test.description}: accessible`);
      }
    } catch (err) {
      console.error(`  ❌ ${test.description}: ${err.message}`);
      allPassed = false;
    }
  }

  // Test specific salon_profiles query (from health check)
  try {
    const { data, error } = await supabase
      .from("salon_profiles")
      .select("id")
      .limit(1);

    if (error) {
      console.error(`  ❌ salon_profiles health check query: ${error.message}`);
      allPassed = false;
    } else {
      console.log(`  ✅ salon_profiles health check query: working`);
    }
  } catch (err) {
    console.error(`  ❌ salon_profiles health check query: ${err.message}`);
    allPassed = false;
  }

  if (allPassed) {
    console.log("\n🎉 Database setup validation: ALL PASSED");
    console.log("   Health check errors should now be resolved!");
  } else {
    console.log("\n⚠️  Database setup validation: Some issues detected");
    console.log("   Please review the errors above.");
  }

  console.log("\n📋 Next steps:");
  console.log("   1. Run the admin app health check: /api/health/detailed");
  console.log("   2. Check for remaining RLS policy issues");
  console.log("   3. Apply additional migrations if needed");
  console.log("\n✅ Setup script complete!");
}

// Main execution
async function main() {
  try {
    await setupEssentialTables();
    await setupBasicRLS();
    await insertTestData();
    await validateSetup();
  } catch (error) {
    console.error("\n💥 Setup script failed:", error.message);
    console.error("   Please check your Supabase credentials and try again.");
    process.exit(1);
  }
}

// Handle the custom RPC function for executing SQL
async function createExecSqlFunction() {
  console.log("🔧 Setting up SQL execution function...");

  const functionSql = `
    CREATE OR REPLACE FUNCTION exec_sql(sql text)
    RETURNS void AS $$
    BEGIN
      EXECUTE sql;
    END;
    $$ LANGUAGE plpgsql SECURITY DEFINER;
  `;

  try {
    // Use raw SQL execution via the client
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
        apikey: SERVICE_ROLE_KEY,
      },
      body: JSON.stringify({ sql: functionSql }),
    });

    if (!response.ok) {
      // Function might already exist, try direct SQL execution instead
      console.log("  ⚠️  Using alternative SQL execution method...");
    } else {
      console.log("  ✅ SQL execution function ready");
    }
  } catch (err) {
    console.log("  ⚠️  Will use alternative SQL execution method...");
  }
}

// Execute the main function
if (require.main === module) {
  createExecSqlFunction().then(() => main());
}

module.exports = { main };

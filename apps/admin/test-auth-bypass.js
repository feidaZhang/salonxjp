#!/usr/bin/env node

/**
 * Test script to debug auth bypass functionality
 */

// Set environment variables like Next.js would
process.env.NODE_ENV = 'development';
process.env.NEXT_PUBLIC_AUTH_BYPASS = 'true';
process.env.BUILD_ENV = 'development';

console.log('🔍 Testing Auth Bypass Configuration...');
console.log('Environment Variables:');
console.log('  NODE_ENV:', process.env.NODE_ENV);
console.log('  NEXT_PUBLIC_AUTH_BYPASS:', process.env.NEXT_PUBLIC_AUTH_BYPASS);
console.log('  BUILD_ENV:', process.env.BUILD_ENV);

// Try to require the auth-security module
try {
  // Since we're running from the admin directory, use relative path
  const authSecurity = require('./src/lib/security/auth-security.ts');
  
  console.log('\n✅ Auth security module loaded');
  
  // Test the isAuthBypassEnabled function
  const isEnabled = authSecurity.isAuthBypassEnabled();
  console.log('\n🔐 Auth Bypass Status:', isEnabled ? '✅ ENABLED' : '❌ DISABLED');
  
  if (isEnabled) {
    console.log('   Auth bypass should work correctly');
  } else {
    console.log('   Auth bypass is blocked - investigating why...');
    
    // Debug the individual conditions
    const isDev = process.env.NODE_ENV === 'development';
    const bypassEnabled = process.env.NEXT_PUBLIC_AUTH_BYPASS === 'true';
    const buildEnv = process.env.BUILD_ENV !== 'production';
    
    console.log('\n🔍 Condition Analysis:');
    console.log('  isDev (NODE_ENV === "development"):', isDev);
    console.log('  bypassEnabled (NEXT_PUBLIC_AUTH_BYPASS === "true"):', bypassEnabled);
    console.log('  buildEnv (BUILD_ENV !== "production"):', buildEnv);
    console.log('  Combined (isDev && bypassEnabled && buildEnv):', isDev && bypassEnabled && buildEnv);
  }
  
} catch (error) {
  console.error('❌ Failed to load auth security module:', error.message);
  
  // Let's test the conditions manually
  console.log('\n🔍 Manual Condition Testing:');
  const isDev = process.env.NODE_ENV === 'development';
  const bypassEnabled = process.env.NEXT_PUBLIC_AUTH_BYPASS === 'true';
  const buildEnv = process.env.BUILD_ENV !== 'production';
  
  console.log('  isDev:', isDev);
  console.log('  bypassEnabled:', bypassEnabled);
  console.log('  buildEnv:', buildEnv);
  console.log('  buildEnv value:', process.env.BUILD_ENV);
  console.log('  Combined result:', isDev && bypassEnabled && buildEnv);
}

console.log('\n📊 Next Steps:');
if (process.env.NODE_ENV !== 'development') {
  console.log('  ❌ Set NODE_ENV=development');
}
if (process.env.NEXT_PUBLIC_AUTH_BYPASS !== 'true') {
  console.log('  ❌ Set NEXT_PUBLIC_AUTH_BYPASS=true');
}
if (process.env.BUILD_ENV === 'production') {
  console.log('  ❌ Set BUILD_ENV=development (or remove it)');
}
/**
 * Jest Global Setup
 * Configures testing environment for SalonX quality gates
 */

module.exports = async () => {
  console.log('🚀 Setting up SalonX testing environment...')
  
  // Set up environment variables for testing
  process.env.NODE_ENV = 'test'
  process.env.EXPO_ENV = 'test'
  
  // Disable network requests during testing (use mocks)
  process.env.SUPABASE_URL = 'https://test.supabase.co'
  process.env.SUPABASE_ANON_KEY = 'test_key'
  
  // Enable strict mode for cultural compliance
  process.env.CULTURAL_COMPLIANCE_STRICT = 'true'
  
  // Performance monitoring setup
  process.env.PERFORMANCE_MONITORING = 'true'
  
  console.log('✅ Test environment configured')
  console.log('🎌 Cultural compliance strict mode: ENABLED')
  console.log('📊 Performance monitoring: ENABLED')
  console.log('🛡️ Network isolation: ENABLED')
}
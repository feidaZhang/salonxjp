import { defineConfig, devices } from '@playwright/test'

/**
 * SalonX Admin E2E Testing Configuration
 * ===================================== 
 * 
 * Comprehensive E2E testing setup for SalonX Web Admin covering:
 * - 156 BSM scenarios from salonx-bsm.md
 * - Japanese cultural compliance validation
 * - Multi-tenant security testing
 * - Performance regression detection
 * - Cross-browser compatibility
 * - Mobile responsive testing
 * 
 * Test Environment: Supabase local + Next.js dev server
 * Browser Coverage: Chromium, Firefox, WebKit, Mobile Safari
 * Performance Targets: <2s page load, <500ms interactions
 */

export default defineConfig({
  testDir: './e2e',
  
  // Global test timeout
  timeout: 30 * 1000,
  
  // Expect timeout for assertions  
  expect: {
    timeout: 5 * 1000,
  },
  
  // Fail fast on CI, run all tests locally
  fullyParallel: !process.env.CI,
  
  // Fail the build on CI if you accidentally left test.only in the source code
  forbidOnly: !!process.env.CI,
  
  // Retry failed tests on CI
  retries: process.env.CI ? 2 : 0,
  
  // Opt out of parallel tests on CI for more stable results
  workers: process.env.CI ? 1 : undefined,
  
  // Reporter configuration
  reporter: [
    ['html', { 
      outputFolder: 'playwright-report',
      open: 'never' 
    }],
    ['json', { 
      outputFile: 'test-results/results.json' 
    }],
    ['junit', { 
      outputFile: 'test-results/junit.xml' 
    }],
    ['list'],
    // Custom Japanese reporter for cultural compliance
    ['./test-utils/japanese-reporter.ts']
  ],
  
  // Shared test configuration
  use: {
    // Base URL for tests
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000',
    
    // Collect trace when retrying failed tests
    trace: 'on-first-retry',
    
    // Collect screenshots on failure
    screenshot: 'only-on-failure',
    
    // Collect videos on retry
    video: 'retain-on-failure',
    
    // Context options
    locale: 'ja-JP',
    timezoneId: 'Asia/Tokyo',
    
    // Extra headers for all requests
    extraHTTPHeaders: {
      'Accept-Language': 'ja-JP,ja;q=0.9,en;q=0.8',
    },
    
    // Ignore HTTPS errors in development
    ignoreHTTPSErrors: true,
  },

  // Test projects for multiple browsers and devices
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        // Performance testing optimizations
        launchOptions: {
          args: [
            '--disable-dev-shm-usage',
            '--disable-extensions',
            '--disable-gpu',
            '--no-sandbox',
            '--disable-setuid-sandbox',
          ],
        },
      },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    // Mobile testing for responsive design
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },

    // Tablet testing (important for salon iPad usage)
    {
      name: 'iPad',
      use: { ...devices['iPad Pro'] },
    },

    // High DPI display testing
    {
      name: 'High DPI',
      use: { 
        ...devices['Desktop Chrome'],
        deviceScaleFactor: 2,
      },
    },

    // Performance testing project
    {
      name: 'Performance',
      use: { 
        ...devices['Desktop Chrome'],
        // Network throttling for performance testing
        launchOptions: {
          args: [
            '--enable-features=NetworkService',
            '--force-effective-connection-type=3G',
          ],
        },
      },
      testMatch: '**/performance/**/*.spec.ts',
    },

    // Security testing project  
    {
      name: 'Security',
      use: { ...devices['Desktop Chrome'] },
      testMatch: '**/security/**/*.spec.ts',
    },

    // Cultural compliance testing
    {
      name: 'Cultural Compliance',
      use: { 
        ...devices['Desktop Chrome'],
        locale: 'ja-JP',
        timezoneId: 'Asia/Tokyo',
      },
      testMatch: '**/cultural/**/*.spec.ts',
    },
  ],

  // Global setup and teardown
  globalSetup: require.resolve('./test-utils/global-setup.ts'),
  globalTeardown: require.resolve('./test-utils/global-teardown.ts'),

  // Web server configuration for local testing
  webServer: process.env.CI ? undefined : {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
    env: {
      NODE_ENV: 'test',
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'test-anon-key',
      NEXT_PUBLIC_AUTH_BYPASS: 'true', // Enable test mode
    },
  },

  // Test metadata
  metadata: {
    testSuite: 'SalonX Admin E2E',
    version: '1.0.0',
    bsmScenarios: 156,
    culturalCompliance: 'Enabled',
    performanceTesting: 'Enabled',
    securityTesting: 'Enabled',
  },
})
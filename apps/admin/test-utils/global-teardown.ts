/**
 * Global Test Teardown for SalonX Admin E2E Tests
 * ================================================
 * 
 * Cleanup operations after test suite completion:
 * - Test data cleanup
 * - Performance report generation
 * - Cultural compliance summary
 * - Resource cleanup
 */

import { FullConfig } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'
import fs from 'fs/promises'
import path from 'path'

const TEST_CONFIG = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || 'test-service-key',
  generateReports: true,
  preserveData: process.env.PRESERVE_TEST_DATA === 'true',
}

async function globalTeardown(config: FullConfig) {
  console.log('🧹 Starting SalonX Admin E2E Test Teardown...')
  
  try {
    // Generate test reports
    if (TEST_CONFIG.generateReports) {
      await generateTestReports()
    }
    
    // Cleanup test data unless preservation is requested
    if (!TEST_CONFIG.preserveData) {
      await cleanupTestData()
    }
    
    // Archive test results
    await archiveTestResults()
    
    console.log('✅ SalonX Admin E2E Test Teardown Complete')
    
  } catch (error) {
    console.error('❌ Test teardown failed:', error)
    throw error
  }
}

async function generateTestReports() {
  console.log('📊 Generating test reports...')
  
  try {
    const reportsDir = path.join(process.cwd(), 'test-results', 'reports')
    await fs.mkdir(reportsDir, { recursive: true })
    
    // Generate performance summary
    await generatePerformanceReport(reportsDir)
    
    // Generate cultural compliance summary
    await generateCulturalComplianceReport(reportsDir)
    
    // Generate security test summary
    await generateSecurityReport(reportsDir)
    
    console.log('✅ Test reports generated successfully')
    
  } catch (error) {
    console.warn('⚠️  Failed to generate test reports:', error)
  }
}

async function generatePerformanceReport(reportsDir: string) {
  const performanceReport = {
    generatedAt: new Date().toISOString(),
    testSuite: 'SalonX Admin E2E',
    baseline: {
      loadTime: process.env.BASELINE_LOAD_TIME ? parseInt(process.env.BASELINE_LOAD_TIME) : null,
    },
    targets: {
      pageLoad: 2000, // 2 seconds
      searchResponse: 200, // 200ms
      exportGeneration: 5000, // 5 seconds
      realtimeSync: 1000, // 1 second
    },
    webVitals: {
      LCP: { target: 2500, threshold: 'warning' },
      FID: { target: 100, threshold: 'error' },
      CLS: { target: 0.1, threshold: 'warning' },
    },
    summary: 'Performance benchmarks will be populated by individual test results',
  }
  
  const reportPath = path.join(reportsDir, 'performance-summary.json')
  await fs.writeFile(reportPath, JSON.stringify(performanceReport, null, 2))
  
  console.log(`📈 Performance report: ${reportPath}`)
}

async function generateCulturalComplianceReport(reportsDir: string) {
  const complianceReport = {
    generatedAt: new Date().toISOString(),
    testSuite: 'SalonX Admin E2E - Cultural Compliance',
    requirements: {
      customerTerminology: {
        required: 'お客様',
        forbidden: ['customer', 'client', 'user', '顧客'],
        compliance: 'PENDING_VALIDATION',
      },
      currencyFormatting: {
        format: '¥X,XXX (税込)',
        compliance: 'PENDING_VALIDATION',
      },
      dateFormatting: {
        format: 'YYYY年MM月DD日',
        compliance: 'PENDING_VALIDATION',
      },
      errorMessages: {
        style: 'polite keigo',
        example: '申し訳ございません、エラーが発生しました',
        compliance: 'PENDING_VALIDATION',
      },
      loadingStates: {
        text: '読み込み中...',
        compliance: 'PENDING_VALIDATION',
      },
    },
    violations: [],
    score: 'PENDING_CALCULATION',
    summary: 'Cultural compliance results will be populated by test execution',
  }
  
  const reportPath = path.join(reportsDir, 'cultural-compliance-summary.json')
  await fs.writeFile(reportPath, JSON.stringify(complianceReport, null, 2))
  
  console.log(`🎌 Cultural compliance report: ${reportPath}`)
}

async function generateSecurityReport(reportsDir: string) {
  const securityReport = {
    generatedAt: new Date().toISOString(),
    testSuite: 'SalonX Admin E2E - Security',
    multiTenant: {
      dataIsolation: 'PENDING_VALIDATION',
      accessControl: 'PENDING_VALIDATION',
      apiSecurity: 'PENDING_VALIDATION',
    },
    authentication: {
      sessionManagement: 'PENDING_VALIDATION',
      passwordSecurity: 'PENDING_VALIDATION',
      biometricAuth: 'PENDING_VALIDATION',
    },
    inputValidation: {
      xssPrevention: 'PENDING_VALIDATION',
      sqlInjection: 'PENDING_VALIDATION',
      csrfProtection: 'PENDING_VALIDATION',
    },
    vulnerabilities: [],
    riskLevel: 'PENDING_ASSESSMENT',
    summary: 'Security test results will be populated by test execution',
  }
  
  const reportPath = path.join(reportsDir, 'security-summary.json')
  await fs.writeFile(reportPath, JSON.stringify(securityReport, null, 2))
  
  console.log(`🔒 Security report: ${reportPath}`)
}

async function cleanupTestData() {
  console.log('🗑️  Cleaning up test data...')
  
  try {
    const supabase = createClient(TEST_CONFIG.supabaseUrl, TEST_CONFIG.supabaseServiceKey)
    
    // Delete test data in dependency order
    const cleanupQueries = [
      // Dependent tables first
      { table: 'appointments', condition: 'salon_id.like.salon-test-%' },
      { table: 'transactions', condition: 'salon_id.like.salon-test-%' },
      { table: 'inventory_movements', condition: 'salon_id.like.salon-test-%' },
      
      // Business entities
      { table: 'products', condition: 'salon_id.like.salon-test-%' },
      { table: 'services', condition: 'salon_id.like.salon-test-%' },
      { table: 'clients', condition: 'salon_id.like.salon-test-%' },
      
      // Users and salons
      { table: 'staff', condition: 'salon_id.like.salon-test-%' },
      { table: 'salons', condition: 'id.like.salon-test-%' },
    ]
    
    for (const query of cleanupQueries) {
      try {
        const { error } = await supabase
          .from(query.table)
          .delete()
          .or(query.condition)
        
        if (error && !error.message.includes('No rows found')) {
          console.warn(`Warning cleaning ${query.table}:`, error.message)
        }
      } catch (err) {
        console.warn(`Warning cleaning ${query.table}:`, err)
      }
    }
    
    // Clean up auth users
    try {
      const testEmails = [
        'owner@salonx-test.com',
        'manager@salonx-test.com',
        'staff@salonx-test.com',
        'owner2@salonx-test.com',
      ]
      
      for (const email of testEmails) {
        try {
          const { data: users } = await supabase.auth.admin.listUsers()
          const testUser = users.users.find(user => user.email === email)
          
          if (testUser) {
            await supabase.auth.admin.deleteUser(testUser.id)
          }
        } catch (err) {
          console.warn(`Warning cleaning auth user ${email}:`, err)
        }
      }
    } catch (err) {
      console.warn('Warning cleaning auth users:', err)
    }
    
    console.log('✅ Test data cleanup complete')
    
  } catch (error) {
    console.warn('⚠️  Test data cleanup failed:', error)
  }
}

async function archiveTestResults() {
  console.log('📁 Archiving test results...')
  
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const archiveDir = path.join(process.cwd(), 'test-results', 'archive', timestamp)
    
    await fs.mkdir(archiveDir, { recursive: true })
    
    // Archive important files
    const filesToArchive = [
      'test-results/results.json',
      'test-results/junit.xml',
      'playwright-report',
    ]
    
    for (const file of filesToArchive) {
      const sourcePath = path.join(process.cwd(), file)
      const targetPath = path.join(archiveDir, path.basename(file))
      
      try {
        await fs.cp(sourcePath, targetPath, { recursive: true })
      } catch (err) {
        // File might not exist, which is okay
        console.warn(`Could not archive ${file}:`, err)
      }
    }
    
    // Create archive summary
    const archiveSummary = {
      timestamp,
      testSuite: 'SalonX Admin E2E',
      archivedFiles: filesToArchive,
      note: 'Test execution results archived for historical analysis',
    }
    
    const summaryPath = path.join(archiveDir, 'archive-summary.json')
    await fs.writeFile(summaryPath, JSON.stringify(archiveSummary, null, 2))
    
    console.log(`✅ Test results archived to: ${archiveDir}`)
    
  } catch (error) {
    console.warn('⚠️  Failed to archive test results:', error)
  }
}

export default globalTeardown
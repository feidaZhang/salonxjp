#!/usr/bin/env node

/**
 * SalonX Settings System - Manual Validation Script
 * 
 * This script performs manual validation of the Settings system
 * by analyzing the rendered HTML and checking for key functionality.
 */

const http = require('http');
const fs = require('fs');

// Test configuration
const BASE_URL = 'http://localhost:3000';
const TIMEOUT = 10000;

// Test results
let testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  tests: []
};

function recordTest(name, passed, details) {
  testResults.total++;
  if (passed) {
    testResults.passed++;
    console.log(`✅ ${name}`);
  } else {
    testResults.failed++;
    console.log(`❌ ${name}: ${details}`);
  }
  
  testResults.tests.push({
    name,
    passed,
    details: details || 'Success'
  });
}

function makeRequest(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: 'GET',
      headers: {
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'User-Agent': 'SalonX-Testing-Agent/1.0'
      },
      timeout: TIMEOUT
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data
        });
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.end();
  });
}

async function testSettingsPageAccess() {
  console.log('\n🔍 Testing Settings Page Access...');
  
  try {
    const response = await makeRequest('/settings');
    
    // Test 1: HTTP Response Code
    recordTest(
      'Settings page returns HTTP 200',
      response.statusCode === 200,
      `Got status code: ${response.statusCode}`
    );
    
    // Test 2: Page contains Japanese content
    const hasJapaneseContent = response.body.includes('設定');
    recordTest(
      'Page contains Japanese "設定" (Settings)',
      hasJapaneseContent,
      'Settings page should have Japanese title'
    );
    
    // Test 3: Check for access denied vs proper access
    const hasAccessDenied = response.body.includes('アクセス権限が不足しています');
    const hasTabNavigation = response.body.includes('基本設定') || 
                             response.body.includes('営業時間') || 
                             response.body.includes('税金設定');
    
    if (hasAccessDenied) {
      recordTest(
        'Admin access validation',
        false,
        'Access denied - check auth configuration'
      );
    } else if (hasTabNavigation) {
      recordTest(
        'Admin access validation',
        true,
        'Settings tabs are accessible'
      );
    } else {
      recordTest(
        'Admin access validation',
        false,
        'Neither access denied nor settings tabs found'
      );
    }
    
    return response.body;
    
  } catch (error) {
    recordTest(
      'Settings page accessibility',
      false,
      `Request failed: ${error.message}`
    );
    return null;
  }
}

async function testJapaneseCulturalCompliance(htmlContent) {
  console.log('\n🎌 Testing Japanese Cultural Compliance...');
  
  if (!htmlContent) {
    recordTest('Cultural compliance tests', false, 'No HTML content to test');
    return;
  }
  
  // Test 1: Correct customer terminology
  const hasCorrectCustomerTerm = htmlContent.includes('お客様');
  recordTest(
    'Uses correct customer terminology (お客様)',
    hasCorrectCustomerTerm,
    'Should use お客様 instead of 顧客/customer/client'
  );
  
  // Test 2: Forbidden customer terms
  const forbiddenTerms = ['顧客', 'customer', 'client', 'user'];
  let foundForbiddenTerms = [];
  
  forbiddenTerms.forEach(term => {
    if (htmlContent.toLowerCase().includes(term.toLowerCase())) {
      foundForbiddenTerms.push(term);
    }
  });
  
  recordTest(
    'No forbidden customer terminology',
    foundForbiddenTerms.length === 0,
    foundForbiddenTerms.length > 0 ? `Found: ${foundForbiddenTerms.join(', ')}` : 'No forbidden terms found'
  );
  
  // Test 3: Japanese navigation breadcrumb
  const hasJapaneseBreadcrumb = htmlContent.includes('パンくずナビゲーション');
  recordTest(
    'Japanese breadcrumb navigation',
    hasJapaneseBreadcrumb,
    'Should have パンくずナビゲーション aria-label'
  );
  
  // Test 4: Japanese error messages (if access denied)
  const hasJapaneseErrorMessage = htmlContent.includes('申し訳ございません') || 
                                  htmlContent.includes('アクセス権限が不足しています');
  if (htmlContent.includes('アクセス権限が不足しています')) {
    recordTest(
      'Japanese error messages',
      hasJapaneseErrorMessage,
      'Uses proper Japanese error messaging'
    );
  }
  
  // Test 5: Settings tabs in Japanese (if accessible)
  const expectedTabs = ['基本設定', '営業時間', '税金設定', 'レシート設定', '連携設定', 'データ管理'];
  let foundTabs = expectedTabs.filter(tab => htmlContent.includes(tab));
  
  if (foundTabs.length > 0) {
    recordTest(
      'Japanese settings tab names',
      foundTabs.length >= 3,
      `Found ${foundTabs.length}/6 tabs: ${foundTabs.join(', ')}`
    );
  }
}

async function testUIUXElements(htmlContent) {
  console.log('\n🎨 Testing UI/UX Elements...');
  
  if (!htmlContent) {
    recordTest('UI/UX tests', false, 'No HTML content to test');
    return;
  }
  
  // Test 1: Page has proper HTML structure
  const hasProperStructure = htmlContent.includes('<html') && 
                             htmlContent.includes('<head') && 
                             htmlContent.includes('<body');
  recordTest(
    'Proper HTML structure',
    hasProperStructure,
    'Page should have html, head, and body elements'
  );
  
  // Test 2: Page has Japanese locale
  const hasJapaneseLocale = htmlContent.includes('lang="ja"');
  recordTest(
    'Japanese locale set',
    hasJapaneseLocale,
    'HTML should have lang="ja" attribute'
  );
  
  // Test 3: Page has viewport meta tag
  const hasViewport = htmlContent.includes('viewport');
  recordTest(
    'Responsive viewport meta tag',
    hasViewport,
    'Should have viewport meta tag for responsive design'
  );
  
  // Test 4: Page has CSS for styling
  const hasCSS = htmlContent.includes('.css') || htmlContent.includes('stylesheet');
  recordTest(
    'CSS stylesheet loaded',
    hasCSS,
    'Page should load CSS for proper styling'
  );
  
  // Test 5: Uses React/Next.js (check for React scripts)
  const hasReactScripts = htmlContent.includes('react') || htmlContent.includes('next');
  recordTest(
    'React/Next.js framework loaded',
    hasReactScripts,
    'Should use React/Next.js framework'
  );
}

async function testPerformanceIndicators(response) {
  console.log('\n⚡ Testing Performance Indicators...');
  
  // Test 1: Response time (we don't have exact timing, but can check if it loaded)
  recordTest(
    'Page loads successfully',
    !!response,
    'Settings page should load without errors'
  );
  
  // Test 2: Content-Type header
  const contentType = response.headers['content-type'];
  recordTest(
    'Proper content type',
    contentType && contentType.includes('text/html'),
    `Content-Type: ${contentType}`
  );
  
  // Test 3: Response size (basic check)
  const contentLength = response.body ? response.body.length : 0;
  recordTest(
    'Reasonable response size',
    contentLength > 1000 && contentLength < 1000000, // Between 1KB and 1MB
    `Response size: ${(contentLength / 1024).toFixed(1)}KB`
  );
  
  // Test 4: No obvious errors in HTML
  const hasJSErrors = response.body.includes('Error') && 
                      response.body.includes('JavaScript');
  recordTest(
    'No JavaScript errors in HTML',
    !hasJSErrors,
    hasJSErrors ? 'Found JavaScript errors' : 'No obvious JS errors'
  );
}

async function generateReport() {
  console.log('\n' + '='.repeat(60));
  console.log('📊 SALONX SETTINGS MANUAL VALIDATION REPORT');
  console.log('='.repeat(60));
  
  const passRate = (testResults.passed / testResults.total * 100).toFixed(1);
  
  console.log(`📈 RESULTS: ${testResults.passed}/${testResults.total} tests passed (${passRate}%)`);
  
  if (testResults.failed > 0) {
    console.log('\n❌ FAILED TESTS:');
    testResults.tests
      .filter(test => !test.passed)
      .forEach(test => {
        console.log(`   • ${test.name}: ${test.details}`);
      });
  }
  
  if (testResults.passed > 0) {
    console.log('\n✅ PASSED TESTS:');
    testResults.tests
      .filter(test => test.passed)
      .forEach(test => {
        console.log(`   • ${test.name}`);
      });
  }
  
  // Production readiness assessment
  const criticalTests = [
    'Settings page returns HTTP 200',
    'Page contains Japanese "設定" (Settings)',
    'No forbidden customer terminology',
    'Proper HTML structure'
  ];
  
  const criticalPassed = testResults.tests
    .filter(test => criticalTests.includes(test.name))
    .every(test => test.passed);
  
  const isProductionReady = passRate >= 80 && criticalPassed;
  
  console.log('\n' + '='.repeat(60));
  if (isProductionReady) {
    console.log('✅ BASIC VALIDATION: PASSED');
    console.log('   Settings system passes basic validation checks');
  } else {
    console.log('❌ BASIC VALIDATION: FAILED');
    console.log('   Critical issues found - requires investigation');
  }
  console.log('='.repeat(60));
  
  // Save detailed report
  const report = {
    timestamp: new Date().toISOString(),
    summary: testResults,
    environment: {
      nodeVersion: process.version,
      baseUrl: BASE_URL
    },
    recommendations: generateRecommendations()
  };
  
  fs.writeFileSync('settings-validation-report.json', JSON.stringify(report, null, 2));
  console.log('\n📄 Detailed report saved to: settings-validation-report.json');
}

function generateRecommendations() {
  const recommendations = [];
  
  testResults.tests.forEach(test => {
    if (!test.passed) {
      switch (test.name) {
        case 'Admin access validation':
          recommendations.push({
            issue: 'Settings page shows access denied',
            priority: 'HIGH',
            solution: 'Check environment variables: NEXT_PUBLIC_AUTH_BYPASS=true and NEXT_PUBLIC_MOCK_USER_ROLE=admin'
          });
          break;
          
        case 'No forbidden customer terminology':
          recommendations.push({
            issue: 'Found forbidden customer terminology',
            priority: 'CRITICAL',
            solution: 'Replace all instances with お客様 - this is zero tolerance requirement'
          });
          break;
          
        case 'Uses correct customer terminology (お客様)':
          recommendations.push({
            issue: 'Missing proper customer terminology',
            priority: 'CRITICAL',
            solution: 'Add お客様 terminology throughout the application'
          });
          break;
      }
    }
  });
  
  return recommendations;
}

// Main execution
async function main() {
  console.log('🚀 Starting SalonX Settings Manual Validation...');
  console.log(`📍 Testing URL: ${BASE_URL}/settings`);
  
  try {
    // Test 1: Settings page access and basic functionality
    const response = await makeRequest('/settings');
    const htmlContent = response ? response.body : null;
    
    await testSettingsPageAccess();
    
    if (htmlContent) {
      // Test 2: Japanese cultural compliance
      await testJapaneseCulturalCompliance(htmlContent);
      
      // Test 3: UI/UX elements
      await testUIUXElements(htmlContent);
      
      // Test 4: Performance indicators
      await testPerformanceIndicators(response);
    }
    
    // Generate comprehensive report
    await generateReport();
    
  } catch (error) {
    console.error('❌ Fatal error during validation:', error.message);
    process.exit(1);
  }
}

// Execute if run directly
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { main, testResults };
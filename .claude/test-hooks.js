#!/usr/bin/env node

/**
 * SalonXJP Hook System Test Suite
 * 
 * This script tests all the quality enforcement hooks to ensure
 * they properly catch violations and enforce standards.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Colors for output
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(colors[color] + message + colors.reset);
}

// Test cases for each hook
const testCases = {
  typescriptValidator: {
    name: 'TypeScript Any Type Validator',
    script: '.claude/hooks/typescript-validator.js',
    testFile: 'test-typescript-violations.ts',
    content: `// Test file with TypeScript 'any' violations
interface Customer {
  id: string;
  name: any; // Should be blocked
  data: Array<any>; // Should be blocked
}

function processData(input: any): Promise<any> {
  return input as any;
}

const userData: Record<string, any> = {};
`,
    expectBlocked: true
  },

  culturalCompliance: {
    name: 'Japanese Cultural Compliance Checker',
    script: '.claude/hooks/cultural-compliance.js', 
    testFile: 'test-cultural-violations.tsx',
    content: `// Test file with cultural compliance violations
import React from 'react';

const CustomerProfile = () => {
  return (
    <div>
      <h1>Customer Profile</h1> {/* Should be お客様 */}
      <p>Welcome user</p> {/* Should be お客様 */}
      <p>Date: 12/25/2024</p> {/* Should be YYYY年MM月DD日 */}
      <p>Price: $100</p> {/* Should be ¥ */}
      <p>Error occurred</p> {/* Should be polite keigo */}
    </div>
  );
};
`,
    expectBlocked: true
  },

  namingValidator: {
    name: 'Professional Naming Validator',
    script: '.claude/hooks/naming-validator.js',
    testFile: 'test-naming-violations.ts',
    content: `// Test file with naming violations (Marvel references)
class StarkManager {
  private hulkData: any;
  
  constructor() {
    this.hulkData = {};
  }
  
  public thorValidation(): boolean {
    const spiderResult = this.ironManProcess();
    return spiderResult;
  }
  
  private ironManProcess() {
    // Captain America style processing
    return true;
  }
}

const avengersList = ['stark', 'hulk', 'thor'];
`,
    expectBlocked: true
  },

  reactNativeValidator: {
    name: 'React Native Tablet Validator',
    script: '.claude/hooks/react-native-validator.sh',
    testFile: 'apps/tablet/src/test-rn-violations.tsx',
    content: `// Test file with React Native violations
import React from 'react';
import { View, ListView, Navigator } from 'react-native'; // Deprecated components

const TabletComponent = () => {
  return (
    <View style={{ width: 320, height: 240 }}> {/* Hardcoded dimensions */}
      <ListView /> {/* Deprecated */}
      <Navigator /> {/* Deprecated */}
    </View>
  );
};
`,
    expectBlocked: true
  }
};

async function createTestFile(testCase) {
  const filePath = path.join('/Users/jonathansoh/Desktop/SalonXJP', testCase.testFile);
  const dir = path.dirname(filePath);
  
  // Create directory if it doesn't exist
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  fs.writeFileSync(filePath, testCase.content);
  return filePath;
}

async function runHookTest(testCase) {
  log(`\n${colors.blue}🧪 Testing: ${testCase.name}${colors.reset}`);
  log(`${colors.cyan}Creating test file: ${testCase.testFile}${colors.reset}`);
  
  try {
    const filePath = await createTestFile(testCase);
    const hookPath = path.join('/Users/jonathansoh/Desktop/SalonXJP', testCase.script);
    
    // Run the hook with the test file
    const command = `cd /Users/jonathansoh/Desktop/SalonXJP && ${hookPath} "${filePath}"`;
    
    try {
      const output = execSync(command, { encoding: 'utf8', timeout: 30000 });
      
      if (testCase.expectBlocked) {
        log(`${colors.red}❌ FAILED: Hook should have blocked but didn't${colors.reset}`);
        log(`${colors.yellow}Output: ${output}${colors.reset}`);
        return false;
      } else {
        log(`${colors.green}✅ PASSED: Hook allowed as expected${colors.reset}`);
        return true;
      }
      
    } catch (error) {
      // Hook script exited with non-zero code (blocked)
      if (testCase.expectBlocked && error.status === 2) {
        log(`${colors.green}✅ PASSED: Hook correctly blocked violations${colors.reset}`);
        log(`${colors.cyan}Block reason: ${error.stdout || error.message}${colors.reset}`);
        return true;
      } else if (!testCase.expectBlocked && error.status !== 2) {
        log(`${colors.green}✅ PASSED: Hook allowed with warnings${colors.reset}`);
        return true;
      } else {
        log(`${colors.red}❌ FAILED: Unexpected hook behavior${colors.reset}`);
        log(`${colors.yellow}Error: ${error.message}${colors.reset}`);
        return false;
      }
    }
    
  } catch (error) {
    log(`${colors.red}❌ ERROR: ${error.message}${colors.reset}`);
    return false;
  } finally {
    // Clean up test file
    try {
      const filePath = path.join('/Users/jonathansoh/Desktop/SalonXJP', testCase.testFile);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (e) {
      // Ignore cleanup errors
    }
  }
}

async function runAllTests() {
  log(`${colors.bold}🚀 SalonXJP Hook System Test Suite${colors.reset}`);
  log(`${colors.cyan}Testing comprehensive quality enforcement system...${colors.reset}\n`);
  
  const results = [];
  
  for (const [key, testCase] of Object.entries(testCases)) {
    const result = await runHookTest(testCase);
    results.push({ name: testCase.name, passed: result });
  }
  
  // Summary
  log(`\n${colors.bold}📊 Test Results Summary${colors.reset}`);
  log(`${colors.blue}${'='.repeat(50)}${colors.reset}`);
  
  let passed = 0;
  let total = results.length;
  
  results.forEach(result => {
    if (result.passed) {
      log(`${colors.green}✅ ${result.name}${colors.reset}`);
      passed++;
    } else {
      log(`${colors.red}❌ ${result.name}${colors.reset}`);
    }
  });
  
  log(`${colors.blue}${'='.repeat(50)}${colors.reset}`);
  log(`${colors.bold}Total: ${passed}/${total} tests passed${colors.reset}`);
  
  if (passed === total) {
    log(`${colors.green}🎉 All hook tests passed! Quality enforcement system is working.${colors.reset}`);
    log(`${colors.cyan}✨ SalonXJP development workflow is protected against violations.${colors.reset}`);
  } else {
    log(`${colors.red}⚠️  Some hooks failed testing. Please review the implementation.${colors.reset}`);
  }
  
  return passed === total;
}

// Run tests if called directly
if (require.main === module) {
  runAllTests()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      log(`${colors.red}💥 Test suite error: ${error.message}${colors.reset}`);
      process.exit(1);
    });
}

module.exports = { runAllTests, testCases };
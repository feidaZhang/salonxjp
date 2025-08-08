#!/usr/bin/env node

/**
 * SalonXJP Notification Hook - OPTIMIZED VERSION
 * 
 * Simplified for reliability and performance following Gemini's recommendations:
 * 1. Enhanced EAGAIN error handling with graceful degradation
 * 2. Simplified notification patterns for faster execution
 * 3. Focus on critical alerts only (Japanese compliance, professional standards)
 * 4. Robust stdin handling with fallback mechanisms
 */

const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m'
};

// Simplified notification patterns (optimized for speed)
const CRITICAL_PATTERNS = {
  // Japanese cultural compliance (most critical)
  culturalViolations: [
    /\bcustomer\b(?!\s*(?:id|data|_id|Id))/gi,
    /\b(?:client|user)\b(?!\s*(?:id|data|_id|Id))/gi
  ],
  
  // Professional naming (zero tolerance) 
  professionalViolations: [
    /\b(?:stark|hulk|thor|banner|widow|marvel|avenger)\b/gi
  ],
  
  // TypeScript safety (critical)
  typeSafetyViolations: [
    /:\s*any[;\s,\}]/gi
  ],
  
  // Multi-tenant security (high priority)
  securityViolations: [
    /auth\.admin|service_role/gi
  ]
};

/**
 * Fast pattern checking with simplified logic
 */
function checkCriticalPatterns(content, filePath = 'unknown') {
  const alerts = [];
  
  // Cultural compliance check
  CRITICAL_PATTERNS.culturalViolations.forEach(pattern => {
    if (pattern.test(content)) {
      alerts.push({
        type: 'CULTURAL_COMPLIANCE',
        severity: 'CRITICAL',
        message: 'お客様 terminology required - non-compliant customer reference found',
        file: path.basename(filePath)
      });
    }
  });

  // Professional naming check  
  CRITICAL_PATTERNS.professionalViolations.forEach(pattern => {
    if (pattern.test(content)) {
      alerts.push({
        type: 'PROFESSIONAL_STANDARDS',
        severity: 'CRITICAL', 
        message: 'Marvel/fictional character reference detected - use professional terminology',
        file: path.basename(filePath)
      });
    }
  });

  // TypeScript safety check
  CRITICAL_PATTERNS.typeSafetyViolations.forEach(pattern => {
    if (pattern.test(content)) {
      alerts.push({
        type: 'TYPE_SAFETY',
        severity: 'HIGH',
        message: 'TypeScript "any" type detected - define specific interface',
        file: path.basename(filePath)
      });
    }
  });

  // Security check
  CRITICAL_PATTERNS.securityViolations.forEach(pattern => {
    if (pattern.test(content)) {
      alerts.push({
        type: 'SECURITY',
        severity: 'HIGH',
        message: 'Admin/service role usage detected - potential RLS bypass',
        file: path.basename(filePath)
      });
    }
  });

  return alerts;
}

/**
 * Display critical alerts with minimal formatting
 */
function displayAlerts(alerts) {
  if (alerts.length === 0) {
    console.error(`${colors.green}✅ No critical issues detected${colors.reset}`);
    return;
  }

  console.error(`${colors.yellow}⚠️  ${alerts.length} alert(s) detected:${colors.reset}`);
  
  alerts.forEach(alert => {
    const color = alert.severity === 'CRITICAL' ? colors.red : colors.yellow;
    console.error(`${color}🚨 ${alert.type}: ${alert.message}${colors.reset}`);
    console.error(`   📁 File: ${alert.file}`);
  });
}

/**
 * Enhanced input handling with EAGAIN error recovery
 */
function getInputData() {
  // Priority 1: Command line arguments (for testing)
  if (process.argv[2]) {
    return process.argv[2];
  }

  // Priority 2: Test file path
  if (process.argv[3] && fs.existsSync(process.argv[3])) {
    try {
      return fs.readFileSync(process.argv[3], 'utf-8');
    } catch (e) {
      console.error(`${colors.yellow}⚠️ Could not read test file: ${e.message}${colors.reset}`);
    }
  }

  // Priority 3: stdin (with EAGAIN handling)
  if (!process.stdin.isTTY) {
    try {
      const input = fs.readFileSync(0, 'utf-8');
      
      if (input.trim()) {
        // Try to parse as JSON (Claude Code hook format)
        try {
          const hookData = JSON.parse(input);
          return hookData.content || hookData.fileContent || hookData.prompt || input;
        } catch (e) {
          // Use raw input if not JSON
          return input.trim();
        }
      }
    } catch (e) {
      // Enhanced EAGAIN handling
      if (e.code === 'EAGAIN') {
        console.error(`${colors.cyan}ℹ️ Notification analysis skipped (stdin temporarily unavailable)${colors.reset}`);
        return null; // Graceful fallback
      } else if (e.code === 'EBADF' || e.code === 'ENOENT') {
        console.error(`${colors.cyan}ℹ️ No input data available for analysis${colors.reset}`);
        return null; // Graceful fallback
      } else {
        console.error(`${colors.yellow}⚠️ Input error: ${e.message}${colors.reset}`);
        return null; // Graceful fallback
      }
    }
  }

  return null; // No input available
}

/**
 * Main execution (optimized for speed and reliability)
 */
function main() {
  try {
    console.error(`${colors.cyan}🔔 SalonXJP Notification System: Real-time Development Alerts${colors.reset}`);
    
    // Get input with enhanced error handling
    const inputData = getInputData();
    
    if (!inputData) {
      // Graceful exit - don't block development
      console.error(`${colors.blue}ℹ️ No content to analyze - continuing${colors.reset}`);
      process.exit(0);
    }

    // Fast critical pattern analysis
    const alerts = checkCriticalPatterns(inputData);
    
    // Display results
    displayAlerts(alerts);

    // Log critical alerts for tracking (non-blocking)
    if (alerts.length > 0) {
      const timestamp = new Date().toISOString();
      const logEntry = `${timestamp}: ${alerts.length} alerts detected\n`;
      
      try {
        fs.mkdirSync('logs', { recursive: true });
        fs.appendFileSync('logs/critical-alerts.log', logEntry);
      } catch (e) {
        // Continue if logging fails - don't block development
      }
    }

    // Always exit successfully - notifications should never block development
    process.exit(0);

  } catch (error) {
    // Ultimate fallback - never block development workflow
    console.error(`${colors.yellow}⚠️ Notification system error: ${error.message}${colors.reset}`);
    console.error(`${colors.cyan}ℹ️ Continuing development (notifications disabled for this session)${colors.reset}`);
    process.exit(0); // Exit successfully to avoid blocking
  }
}

// Export for testing
if (require.main === module) {
  main();
}

module.exports = {
  checkCriticalPatterns,
  displayAlerts,
  getInputData,
  CRITICAL_PATTERNS
};
#!/usr/bin/env node

/**
 * SalonXJP Notification Hook - Real-time Development Alerts
 * 
 * This script provides real-time notifications for critical development events:
 * 1. Cultural compliance violations (immediate alerts)
 * 2. Multi-tenant security breach warnings
 * 3. Performance threshold violations
 * 4. Professional naming standard alerts
 * 5. BSM test scenario coverage notifications
 * 6. Development milestone achievements
 * 7. Architecture pattern violations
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
  magenta: '\x1b[35m',
  reset: '\x1b[0m'
};

// Notification severity levels
const SEVERITY = {
  CRITICAL: { level: 4, emoji: '🚨', color: colors.red },
  HIGH: { level: 3, emoji: '⚠️', color: colors.yellow },
  MEDIUM: { level: 2, emoji: '💡', color: colors.blue },
  LOW: { level: 1, emoji: 'ℹ️', color: colors.cyan },
  SUCCESS: { level: 0, emoji: '✅', color: colors.green }
};

// Real-time notification patterns and triggers
const NOTIFICATION_TRIGGERS = {
  culturalCompliance: {
    name: 'Japanese Cultural Compliance',
    patterns: [
      {
        trigger: /\bcustomer\b(?!\s*(?:id|data|_id|Id))/gi,
        severity: SEVERITY.CRITICAL,
        message: 'お客様 terminology required - "customer" found in UI context',
        suggestion: 'Replace with お客様 for customer references in user interface',
        immediate: true
      },
      {
        trigger: /\b(?:client|user)\b(?!\s*(?:id|data|_id|Id))/gi,
        severity: SEVERITY.HIGH,
        message: 'Non-compliant customer terminology detected',
        suggestion: 'Use お客様 for customer references in business context',
        immediate: true
      },
      {
        trigger: /Sorry,|Error:|Failed/gi,
        severity: SEVERITY.MEDIUM,
        message: 'English error messages detected - Japanese keigo required',
        suggestion: 'Use 申し訳ございません for error messages',
        immediate: false
      }
    ]
  },

  professionalNaming: {
    name: 'Professional Naming Standards',
    patterns: [
      {
        trigger: /\b(?:stark|hulk|banner|thor|widow|hawk|captain|fury|rocket|groot|vision|ultron|marvel|avenger)\b/gi,
        severity: SEVERITY.CRITICAL,
        message: 'BLOCKED: Marvel/fictional character references are forbidden',
        suggestion: 'Use professional business terminology (e.g., "optimizer" not "hulkOptimizer")',
        immediate: true
      },
      {
        trigger: /\b(?:spider|ant)(?:man|sync|deploy|build)\b/gi,
        severity: SEVERITY.CRITICAL,
        message: 'Unprofessional naming pattern detected',
        suggestion: 'Use descriptive business names (e.g., "realTimeSync" not "spiderSync")',
        immediate: true
      }
    ]
  },

  multiTenantSecurity: {
    name: 'Multi-Tenant Security',
    patterns: [
      {
        trigger: /\.select\([^)]*\)(?!\s*\.eq\(['"`]salon_id['"`])/gi,
        severity: SEVERITY.HIGH,
        message: 'Database query without explicit salon_id filtering detected',
        suggestion: 'Verify RLS policy is active - manual salon_id filtering may indicate RLS bypass',
        immediate: true
      },
      {
        trigger: /WHERE\s+salon_id\s*=/gi,
        severity: SEVERITY.MEDIUM,
        message: 'Manual salon_id filtering detected - RLS should handle this automatically',
        suggestion: 'Remove manual WHERE salon_id - let RLS policies handle tenant isolation',
        immediate: false
      },
      {
        trigger: /auth\.admin|service_role/gi,
        severity: SEVERITY.CRITICAL,
        message: 'Admin/service role usage detected - potential RLS bypass',
        suggestion: 'Use authenticated user context to maintain RLS enforcement',
        immediate: true
      }
    ]
  },

  typeScriptSafety: {
    name: 'TypeScript Safety',
    patterns: [
      {
        trigger: /:\s*any[;\s,\\\}]/gi,
        severity: SEVERITY.HIGH,
        message: 'TypeScript "any" type detected - type safety compromised',
        suggestion: 'Define specific interface or use proper TypeScript types',
        immediate: true
      },
      {
        trigger: /@ts-ignore|@ts-nocheck/gi,
        severity: SEVERITY.MEDIUM,
        message: 'TypeScript safety bypass detected',
        suggestion: 'Address TypeScript errors instead of suppressing them',
        immediate: false
      }
    ]
  },

  performanceAlerts: {
    name: 'Performance Standards',
    patterns: [
      {
        trigger: /console\.log|console\.warn|console\.error/gi,
        severity: SEVERITY.LOW,
        message: 'Console logging detected - may impact production performance',
        suggestion: 'Use proper logging service or remove debug statements',
        immediate: false
      },
      {
        trigger: /\.map\(.*\.map\(/gi,
        severity: SEVERITY.MEDIUM,
        message: 'Nested array mapping detected - potential performance issue',
        suggestion: 'Consider optimizing nested iterations for better performance',
        immediate: false
      }
    ]
  },

  architecturePatterns: {
    name: 'Architecture Compliance',
    patterns: [
      {
        trigger: /fetch\(|axios\.|http\./gi,
        severity: SEVERITY.MEDIUM,
        message: 'Direct HTTP client usage - consider using Supabase client',
        suggestion: 'Use Supabase client for database operations when possible',
        immediate: false
      },
      {
        trigger: /useState.*\[\].*,.*set.*\[\]/gi,
        severity: SEVERITY.LOW,
        message: 'Array state pattern - consider React Query for server state',
        suggestion: 'Use React Query for server-side data management',
        immediate: false
      }
    ]
  }
};

// BSM Test Scenario Coverage Tracking
const BSM_COVERAGE_ALERTS = {
  scenarios: ['AUTH', 'APPT', 'CLIENT', 'POS', 'SYNC', 'EDGE'],
  thresholds: {
    critical: 0.5,  // 50% coverage required
    warning: 0.8    // 80% coverage target
  }
};

/**
 * Process notification triggers for given content
 */
function processNotificationTriggers(content, filePath = 'unknown') {
  const notifications = [];
  const timestamp = new Date().toISOString();

  Object.entries(NOTIFICATION_TRIGGERS).forEach(([categoryName, category]) => {
    category.patterns.forEach(pattern => {
      const matches = content.match(pattern.trigger);
      if (matches) {
        notifications.push({
          category: categoryName,
          categoryDisplay: category.name,
          severity: pattern.severity,
          message: pattern.message,
          suggestion: pattern.suggestion,
          filePath,
          matches: matches.length,
          examples: matches.slice(0, 3), // First 3 examples
          immediate: pattern.immediate,
          timestamp
        });
      }
    });
  });

  return notifications;
}

/**
 * Generate notification message with proper formatting
 */
function formatNotification(notification) {
  const severity = notification.severity;
  const header = `${severity.emoji} ${severity.color}${notification.categoryDisplay}${colors.reset}`;
  
  let message = `\n${header}\n`;
  message += `${colors.cyan}📁 File: ${notification.filePath}${colors.reset}\n`;
  message += `🔍 ${notification.message}\n`;
  message += `💡 ${notification.suggestion}\n`;
  
  if (notification.matches > 1) {
    message += `📊 Found ${notification.matches} occurrence(s)\n`;
  }
  
  if (notification.examples.length > 0) {
    message += `🔤 Examples: ${notification.examples.join(', ')}\n`;
  }
  
  return message;
}

/**
 * Send immediate notification for critical issues
 */
function sendImmediateNotification(notification) {
  if (notification.immediate && notification.severity.level >= SEVERITY.HIGH.level) {
    console.error(formatNotification(notification));
    
    // Log to immediate alerts file
    const alertsLog = 'logs/immediate-alerts.log';
    const logEntry = `${notification.timestamp}: [${notification.severity.level}] ${notification.categoryDisplay} - ${notification.message} (${notification.filePath})\n`;
    
    try {
      fs.mkdirSync('logs', { recursive: true });
      fs.appendFileSync(alertsLog, logEntry);
    } catch (e) {
      // Continue if logging fails
    }
  }
}

/**
 * Check BSM test scenario coverage
 */
function checkBSMCoverage() {
  try {
    // Look for test files and BSM scenario references
    const testFiles = [];
    const scenarios = new Set();
    
    // Scan for test files
    function scanDirectory(dir) {
      if (!fs.existsSync(dir)) return;
      
      const items = fs.readdirSync(dir);
      items.forEach(item => {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
          scanDirectory(fullPath);
        } else if (item.match(/\.(test|spec)\.(ts|tsx|js|jsx)$/)) {
          testFiles.push(fullPath);
        }
      });
    }
    
    scanDirectory('.');
    
    // Analyze test files for BSM scenarios
    testFiles.forEach(file => {
      try {
        const content = fs.readFileSync(file, 'utf-8');
        BSM_COVERAGE_ALERTS.scenarios.forEach(scenario => {
          const pattern = new RegExp(`${scenario}-\\d{3}`, 'gi');
          if (pattern.test(content)) {
            scenarios.add(scenario);
          }
        });
      } catch (e) {
        // Continue if file read fails
      }
    });
    
    const coverage = scenarios.size / BSM_COVERAGE_ALERTS.scenarios.length;
    
    if (coverage < BSM_COVERAGE_ALERTS.thresholds.critical) {
      return {
        severity: SEVERITY.CRITICAL,
        message: `BSM test coverage critically low: ${Math.round(coverage * 100)}%`,
        suggestion: `Add test scenarios for: ${BSM_COVERAGE_ALERTS.scenarios.filter(s => !scenarios.has(s)).join(', ')}`,
        immediate: true
      };
    } else if (coverage < BSM_COVERAGE_ALERTS.thresholds.warning) {
      return {
        severity: SEVERITY.HIGH,
        message: `BSM test coverage below target: ${Math.round(coverage * 100)}%`,
        suggestion: `Improve coverage for: ${BSM_COVERAGE_ALERTS.scenarios.filter(s => !scenarios.has(s)).join(', ')}`,
        immediate: false
      };
    } else {
      return {
        severity: SEVERITY.SUCCESS,
        message: `BSM test coverage excellent: ${Math.round(coverage * 100)}%`,
        suggestion: 'Maintain comprehensive test scenario coverage',
        immediate: false
      };
    }
  } catch (e) {
    return {
      severity: SEVERITY.LOW,
      message: 'Could not analyze BSM test coverage',
      suggestion: 'Ensure test files are accessible and properly structured',
      immediate: false
    };
  }
}

/**
 * Generate development milestone notifications
 */
function checkDevelopmentMilestones() {
  const milestones = [];
  
  try {
    // Check git commits for milestone patterns
    const { execSync } = require('child_process');
    const recentCommits = execSync('git log --oneline -10 2>/dev/null || echo ""', { encoding: 'utf-8' });
    
    const milestonePatterns = [
      { pattern: /feat:|feature:/gi, milestone: 'New Feature Completed', emoji: '🎉' },
      { pattern: /fix:|bugfix:/gi, milestone: 'Bug Fix Deployed', emoji: '🐛' },
      { pattern: /refactor:/gi, milestone: 'Code Refactoring Completed', emoji: '♻️' },
      { pattern: /test:|testing:/gi, milestone: 'Test Coverage Improved', emoji: '🧪' },
      { pattern: /security:/gi, milestone: 'Security Enhancement', emoji: '🔒' }
    ];
    
    milestonePatterns.forEach(({ pattern, milestone, emoji }) => {
      if (pattern.test(recentCommits)) {
        milestones.push({
          severity: SEVERITY.SUCCESS,
          message: `${emoji} ${milestone}`,
          suggestion: 'Continue maintaining high development standards',
          immediate: false
        });
      }
    });
  } catch (e) {
    // Continue if git analysis fails
  }
  
  return milestones;
}

/**
 * Main notification processing logic
 */
function main() {
  try {
    console.error(`${colors.cyan}🔔 SalonXJP Notification System: Real-time Development Alerts${colors.reset}`);
    
    let inputData = '';
    
    if (process.stdin.isTTY) {
      // Testing mode
      const testFile = process.argv[2];
      const testContent = process.argv[3];
      
      if (testFile && fs.existsSync(testFile)) {
        inputData = fs.readFileSync(testFile, 'utf-8');
      } else if (testContent) {
        inputData = testContent;
      } else {
        console.log('No input provided for notification processing');
        process.exit(0);
      }
    } else {
      // Production: read from stdin
      inputData = fs.readFileSync(0, 'utf-8');
    }

    // Parse hook data if JSON
    let content = inputData;
    let filePath = 'unknown';
    
    try {
      const hookData = JSON.parse(inputData);
      content = hookData.content || hookData.fileContent || inputData;
      filePath = hookData.filePath || hookData.path || 'unknown';
    } catch (e) {
      // Use raw input if not JSON
    }

    if (!content) {
      process.exit(0);
    }

    // Process notification triggers
    const notifications = processNotificationTriggers(content, filePath);
    
    // Send immediate notifications
    notifications.forEach(notification => {
      sendImmediateNotification(notification);
    });

    // Check BSM coverage
    const bsmCoverage = checkBSMCoverage();
    if (bsmCoverage.severity.level >= SEVERITY.HIGH.level) {
      console.error(formatNotification({
        ...bsmCoverage,
        categoryDisplay: 'BSM Test Coverage',
        filePath: 'test suite analysis'
      }));
    }

    // Check development milestones
    const milestones = checkDevelopmentMilestones();
    milestones.forEach(milestone => {
      if (milestone.severity === SEVERITY.SUCCESS) {
        console.error(`${colors.green}${milestone.message}${colors.reset}`);
      }
    });

    // Generate summary report
    if (notifications.length > 0) {
      const criticalCount = notifications.filter(n => n.severity.level >= SEVERITY.CRITICAL.level).length;
      const highCount = notifications.filter(n => n.severity.level === SEVERITY.HIGH.level).length;
      
      console.error(`\n${colors.cyan}📊 SalonXJP Notification Summary:${colors.reset}`);
      console.error(`   🚨 Critical: ${criticalCount}`);
      console.error(`   ⚠️  High: ${highCount}`);
      console.error(`   📝 Total: ${notifications.length}`);
      
      if (criticalCount > 0) {
        console.error(`\n${colors.red}🚫 IMMEDIATE ACTION REQUIRED for ${criticalCount} critical issue(s)${colors.reset}`);
      }
    } else {
      console.error(`${colors.green}✅ No development alerts - SalonXJP standards maintained${colors.reset}`);
    }

    // Log notification summary
    const timestamp = new Date().toISOString();
    const logEntry = `${timestamp}: Notifications processed - ${notifications.length} alerts generated for ${filePath}\n`;
    
    try {
      fs.mkdirSync('logs', { recursive: true });
      fs.appendFileSync('logs/notification-summary.log', logEntry);
    } catch (e) {
      // Continue if logging fails
    }

    process.exit(0);

  } catch (error) {
    console.error(`${colors.red}Error in Notification hook: ${error.message}${colors.reset}`);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  processNotificationTriggers,
  formatNotification,
  checkBSMCoverage,
  NOTIFICATION_TRIGGERS,
  SEVERITY
};
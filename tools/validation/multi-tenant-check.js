#!/usr/bin/env node

/**
 * SalonXJP Multi-Tenant Architecture Check
 * 
 * This script validates multi-tenant patterns in code files to ensure:
 * 1. All database queries respect salon_id isolation
 * 2. Business logic includes proper tenant awareness
 * 3. No cross-tenant data access vulnerabilities
 * 4. RLS policies are properly leveraged (not bypassed)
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

// Multi-tenant validation patterns
const MULTI_TENANT_PATTERNS = {
  // Potential RLS bypass patterns (high severity)
  rlsBypass: {
    patterns: [
      // Service role usage (bypasses RLS)
      /service_role|auth\.admin/gi,
      // Manual salon_id filtering where RLS should handle it
      /WHERE\s+salon_id\s*=/gi,
      /\.eq\(['"`]salon_id['"`]\s*,/gi
    ],
    severity: 'HIGH',
    category: 'RLS Bypass Risk',
    message: 'Potential Row Level Security bypass detected',
    suggestion: 'Use authenticated user context to maintain RLS enforcement'
  },

  // Database queries without tenant awareness (medium severity)
  tenantAwareness: {
    patterns: [
      // Supabase queries that might need tenant consideration
      /\.from\(['"`][^'"`]*['"`]\)[\s\S]*?\.select\(/gi,
      /\.insert\([\s\S]*?\)/gi,
      /\.update\([\s\S]*?\)/gi,
      /\.delete\(\)/gi
    ],
    severity: 'MEDIUM',
    category: 'Tenant Awareness',
    message: 'Database query should verify RLS policy coverage',
    suggestion: 'Ensure this table has proper RLS policy for salon_id isolation'
  },

  // Cross-tenant data references (critical)
  crossTenant: {
    patterns: [
      // Hardcoded salon_id values (actual assignments, not type definitions)
      /salon_id\s*=\s*['"`][^'"`]+['"`]/gi,
      // Direct salon ID assignments in code
      /salonId\s*=\s*['"`][^'"`]+['"`]/gi
    ],
    severity: 'CRITICAL',
    category: 'Cross-Tenant Risk',
    message: 'Hardcoded salon_id assignment detected',
    suggestion: 'Use dynamic salon_id from authenticated user context only'
  },

  // Good patterns (informational)
  goodPatterns: {
    patterns: [
      // Proper business logic patterns
      /interface\s+\w*Data\s*\{[\s\S]*?salon_id:\s*string/gi,
      // RLS-aware queries (informational)
      /\/\/ RLS automatically filters/gi,
      /auth\.jwt\(\)/gi
    ],
    severity: 'INFO',
    category: 'Good Pattern',
    message: 'Multi-tenant best practice detected',
    suggestion: 'Continue following this pattern'
  }
};

/**
 * Check file content for multi-tenant patterns
 */
function checkMultiTenantPatterns(content, filePath = 'unknown') {
  const issues = [];
  const timestamp = new Date().toISOString();

  Object.entries(MULTI_TENANT_PATTERNS).forEach(([patternName, pattern]) => {
    pattern.patterns.forEach(regex => {
      const matches = content.match(regex);
      if (matches) {
        issues.push({
          pattern: patternName,
          severity: pattern.severity,
          category: pattern.category,
          message: pattern.message,
          suggestion: pattern.suggestion,
          filePath,
          matches: matches.length,
          examples: matches.slice(0, 2), // First 2 examples
          timestamp
        });
      }
    });
  });

  return issues;
}

/**
 * Analyze specific patterns for common multi-tenant issues
 */
function analyzeSpecificPatterns(content) {
  const analysis = {
    hasRlsPolicies: /CREATE POLICY|RLS|row level security/gi.test(content),
    hasManualFiltering: /WHERE\s+salon_id\s*=/gi.test(content),
    hasServiceRole: /service_role|auth\.admin/gi.test(content),
    hasTenantInterface: /salon_id:\s*string/gi.test(content),
    hasAuthContext: /auth\.jwt|auth\.user/gi.test(content)
  };

  const warnings = [];

  // Check for concerning patterns
  if (analysis.hasServiceRole) {
    warnings.push({
      type: 'SERVICE_ROLE',
      message: 'Service role usage bypasses RLS - ensure this is intentional',
      severity: 'HIGH'
    });
  }

  if (analysis.hasManualFiltering && !analysis.hasRlsPolicies) {
    warnings.push({
      type: 'MANUAL_FILTERING',
      message: 'Manual salon_id filtering detected - RLS should handle this',
      severity: 'MEDIUM'
    });
  }

  if (!analysis.hasTenantInterface && /interface\s+\w*Data/.test(content)) {
    warnings.push({
      type: 'MISSING_TENANT_FIELD',
      message: 'Data interface missing salon_id field',
      severity: 'MEDIUM'
    });
  }

  return { analysis, warnings };
}

/**
 * Generate report for multi-tenant check results
 */
function generateReport(issues, specificAnalysis, filePath) {
  let report = '';
  
  if (issues.length === 0 && specificAnalysis.warnings.length === 0) {
    return {
      passed: true,
      message: `${colors.green}✅ Multi-tenant check: PASSED${colors.reset}`,
      details: 'No multi-tenant issues detected'
    };
  }

  // Count issues by severity
  const critical = issues.filter(i => i.severity === 'CRITICAL').length;
  const high = issues.filter(i => i.severity === 'HIGH').length;
  const medium = issues.filter(i => i.severity === 'MEDIUM').length;
  const info = issues.filter(i => i.severity === 'INFO').length;

  const totalWarnings = critical + high + medium + specificAnalysis.warnings.length;
  
  if (critical > 0 || high > 0 || totalWarnings > 5) {
    // Fail for critical or high severity issues
    report += `${colors.red}❌ Multi-tenant check: FAILED${colors.reset}\n`;
    report += `🚨 Critical: ${critical}, High: ${high}, Medium: ${medium}\n`;
    
    // Show critical and high severity issues
    issues.filter(i => ['CRITICAL', 'HIGH'].includes(i.severity)).forEach(issue => {
      report += `\n${colors.red}🚨 ${issue.category}:${colors.reset}\n`;
      report += `   ${issue.message}\n`;
      report += `   💡 ${issue.suggestion}\n`;
      if (issue.examples.length > 0) {
        report += `   🔍 Found: ${issue.examples[0]}\n`;
      }
    });

    return {
      passed: false,
      message: report,
      details: `${totalWarnings} multi-tenant issues found`
    };
  } else {
    // Pass with warnings
    report += `${colors.yellow}⚠️ Multi-tenant check: PASSED WITH WARNINGS${colors.reset}\n`;
    report += `📊 Medium: ${medium}, Info: ${info}\n`;
    
    if (medium > 0) {
      report += `${colors.yellow}💡 Consider reviewing medium-priority patterns${colors.reset}\n`;
    }

    return {
      passed: true,
      message: report,
      details: `${medium} medium-priority items to review`
    };
  }
}

/**
 * Main execution logic
 */
function main() {
  try {
    const filePath = process.argv[2] || process.env.CLAUDE_FILE_PATH;
    
    if (!filePath) {
      console.log('No file path provided for multi-tenant check');
      process.exit(0);
    }

    // Skip non-code files
    const fileExt = path.extname(filePath).toLowerCase();
    if (!['.ts', '.tsx', '.js', '.jsx', '.sql'].includes(fileExt)) {
      console.log(`${colors.blue}ℹ️ Skipping multi-tenant check for non-code file${colors.reset}`);
      process.exit(0);
    }

    if (!fs.existsSync(filePath)) {
      console.log(`${colors.yellow}⚠️ File not found for multi-tenant check: ${filePath}${colors.reset}`);
      process.exit(0);
    }

    console.log(`${colors.cyan}🏢 Multi-tenant check: ${path.basename(filePath)}${colors.reset}`);

    const content = fs.readFileSync(filePath, 'utf-8');
    
    if (!content.trim()) {
      console.log(`${colors.blue}ℹ️ Empty file - multi-tenant check skipped${colors.reset}`);
      process.exit(0);
    }

    // Perform multi-tenant pattern analysis
    const issues = checkMultiTenantPatterns(content, filePath);
    const specificAnalysis = analyzeSpecificPatterns(content);
    
    // Generate and display report
    const report = generateReport(issues, specificAnalysis, filePath);
    console.log(report.message);

    // Exit with appropriate code
    if (report.passed) {
      process.exit(0);
    } else {
      process.exit(1);
    }

  } catch (error) {
    console.error(`${colors.red}Error in multi-tenant check: ${error.message}${colors.reset}`);
    // Don't fail the hook for script errors - just warn
    console.log(`${colors.yellow}⚠️ Multi-tenant check could not complete - continuing${colors.reset}`);
    process.exit(0);
  }
}

// Export for testing
if (require.main === module) {
  main();
}

module.exports = {
  checkMultiTenantPatterns,
  analyzeSpecificPatterns,
  generateReport,
  MULTI_TENANT_PATTERNS
};
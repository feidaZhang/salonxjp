#!/usr/bin/env node

/**
 * SalonXJP SubagentStop Hook - Agent Quality Gates
 * 
 * This script runs when specialized agents finish responding to ensure
 * they have met SalonXJP quality standards and completion requirements.
 * 
 * Agent-Specific Quality Gates:
 * - e2e-testing-specialist: BSM scenario coverage validation
 * - security-analysis-specialist: Multi-tenant isolation checks
 * - mobile-app-developer: Real device testing requirements
 * - frontend-development-specialist: Japanese compliance validation
 * - All agents: Professional naming and architecture compliance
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

// Agent-specific quality gates and requirements
const AGENT_QUALITY_GATES = {
  'e2e-testing-specialist': {
    displayName: 'E2E Testing Specialist',
    requiredChecks: [
      {
        name: 'BSM Scenario Coverage',
        check: (agentOutput) => {
          // Check for BSM scenario references
          const bsmPatterns = [
            /BSM-\d+/gi,
            /AUTH-\d{3}/gi,
            /APPT-\d{3}/gi,
            /CLIENT-\d{3}/gi,
            /POS-\d{3}/gi,
            /SYNC-\d{3}/gi,
            /EDGE-\d{3}/gi
          ];
          return bsmPatterns.some(pattern => pattern.test(agentOutput));
        },
        failureMessage: 'E2E testing must reference BSM scenarios (AUTH-001, APPT-001, etc.)',
        requirement: 'Include specific BSM scenario validation in test implementation'
      },
      {
        name: 'Real Device Testing',
        check: (agentOutput) => {
          const devicePatterns = [
            /real device/gi,
            /physical device/gi,
            /iPad/gi,
            /hardware test/gi,
            /device farm/gi,
            /BrowserStack|Sauce Labs/gi
          ];
          return devicePatterns.some(pattern => pattern.test(agentOutput));
        },
        failureMessage: 'E2E testing must include real device validation',
        requirement: 'Specify real iPad/device testing approach'
      },
      {
        name: 'Japanese User Journey',
        check: (agentOutput) => {
          return /お客様|Japanese|cultural|compliance/gi.test(agentOutput);
        },
        failureMessage: 'E2E tests must validate Japanese user experience',
        requirement: 'Include Japanese cultural compliance in test scenarios'
      }
    ]
  },

  'security-analysis-specialist': {
    displayName: 'Security Analysis Specialist',
    requiredChecks: [
      {
        name: 'Multi-Tenant Isolation',
        check: (agentOutput) => {
          const patterns = [
            /salon_id/gi,
            /tenant isolation/gi,
            /RLS|row level security/gi,
            /multi.?tenant/gi,
            /data isolation/gi
          ];
          return patterns.some(pattern => pattern.test(agentOutput));
        },
        failureMessage: 'Security analysis must validate multi-tenant isolation',
        requirement: 'Verify salon_id isolation and RLS policy effectiveness'
      },
      {
        name: 'Authentication Security',
        check: (agentOutput) => {
          const patterns = [
            /authentication|auth/gi,
            /JWT|token/gi,
            /session|security/gi,
            /unauthorized access/gi
          ];
          return patterns.some(pattern => pattern.test(agentOutput));
        },
        failureMessage: 'Security analysis must cover authentication mechanisms',
        requirement: 'Validate JWT handling and session security'
      },
      {
        name: 'Data Privacy Compliance',
        check: (agentOutput) => {
          const patterns = [
            /privacy|GDPR|data protection/gi,
            /sensitive data|PII/gi,
            /encryption|secure/gi
          ];
          return patterns.some(pattern => pattern.test(agentOutput));
        },
        failureMessage: 'Security analysis must address data privacy',
        requirement: 'Ensure customer data protection and privacy compliance'
      }
    ]
  },

  'mobile-app-developer': {
    displayName: 'Mobile App Developer',
    requiredChecks: [
      {
        name: 'iPad Optimization',
        check: (agentOutput) => {
          const patterns = [
            /iPad|tablet/gi,
            /responsive|screen size/gi,
            /touch|gesture/gi,
            /performance|60fps/gi
          ];
          return patterns.some(pattern => pattern.test(agentOutput));
        },
        failureMessage: 'Mobile development must optimize for iPad/tablet usage',
        requirement: 'Ensure tablet-specific UI patterns and performance'
      },
      {
        name: 'React Native Best Practices',
        check: (agentOutput) => {
          const patterns = [
            /React Native/gi,
            /native module/gi,
            /platform specific/gi,
            /performance/gi,
            /Fabric|TurboModules/gi
          ];
          return patterns.some(pattern => pattern.test(agentOutput));
        },
        failureMessage: 'Must follow React Native best practices',
        requirement: 'Use React Native 0.72+ features and optimization patterns'
      },
      {
        name: 'Japanese Input Support',
        check: (agentOutput) => {
          const patterns = [
            /Japanese|IME/gi,
            /input method/gi,
            /cultural|locale/gi,
            /お客様/gi
          ];
          return patterns.some(pattern => pattern.test(agentOutput));
        },
        failureMessage: 'Mobile UI must support Japanese input and cultural patterns',
        requirement: 'Implement proper Japanese IME support and cultural UI'
      }
    ]
  },

  'frontend-development-specialist': {
    displayName: 'Frontend Development Specialist',
    requiredChecks: [
      {
        name: 'Japanese Cultural Compliance',
        check: (agentOutput) => {
          const hasJapaneseTerms = /お客様/gi.test(agentOutput);
          const avoidsEnglishTerms = !/\bcustomer\b|\bclient\b|\buser\b/gi.test(agentOutput) || 
                                   /customer.*data|client.*id|user.*id/gi.test(agentOutput); // Allow technical terms
          return hasJapaneseTerms || avoidsEnglishTerms;
        },
        failureMessage: 'Frontend components must use Japanese business terminology',
        requirement: 'Use お客様 for customer references in UI components'
      },
      {
        name: 'Responsive Design',
        check: (agentOutput) => {
          const patterns = [
            /responsive|mobile/gi,
            /Tailwind|CSS/gi,
            /screen size|breakpoint/gi,
            /accessibility|a11y/gi
          ];
          return patterns.some(pattern => pattern.test(agentOutput));
        },
        failureMessage: 'Frontend components must be responsive and accessible',
        requirement: 'Implement responsive design with accessibility standards'
      },
      {
        name: 'Performance Optimization',
        check: (agentOutput) => {
          const patterns = [
            /performance|optimization/gi,
            /lazy load|suspense/gi,
            /bundle size|lighthouse/gi,
            /memoization|useMemo/gi
          ];
          return patterns.some(pattern => pattern.test(agentOutput));
        },
        failureMessage: 'Frontend code must consider performance optimization',
        requirement: 'Implement performance best practices and optimization'
      }
    ]
  },

  'backend-infrastructure-specialist': {
    displayName: 'Backend Infrastructure Specialist',
    requiredChecks: [
      {
        name: 'Supabase-First Architecture',
        check: (agentOutput) => {
          const patterns = [
            /Supabase/gi,
            /PostgreSQL|database/gi,
            /Edge Function|RLS/gi,
            /realtime|subscription/gi
          ];
          return patterns.some(pattern => pattern.test(agentOutput));
        },
        failureMessage: 'Backend solutions must use Supabase-first architecture',
        requirement: 'Leverage Supabase features instead of custom backend solutions'
      },
      {
        name: 'Multi-Tenant Database Design',
        check: (agentOutput) => {
          const patterns = [
            /salon_id/gi,
            /tenant/gi,
            /RLS|row level/gi,
            /isolation|security/gi
          ];
          return patterns.some(pattern => pattern.test(agentOutput));
        },
        failureMessage: 'Database design must enforce multi-tenant isolation',
        requirement: 'Ensure all tables have salon_id and proper RLS policies'
      },
      {
        name: 'Performance Requirements',
        check: (agentOutput) => {
          const patterns = [
            /performance|latency/gi,
            /query optimization|index/gi,
            /50ms|100ms|200ms/gi,
            /connection pool/gi
          ];
          return patterns.some(pattern => pattern.test(agentOutput));
        },
        failureMessage: 'Backend solutions must meet performance targets',
        requirement: 'Target <50ms simple queries, <200ms complex queries'
      }
    ]
  }
};

// Universal quality gates for all agents
const UNIVERSAL_QUALITY_GATES = [
  {
    name: 'Professional Naming',
    check: (agentOutput, agentType) => {
      // Check for forbidden Marvel/fictional references
      const forbiddenPatterns = [
        /\b(?:stark|ironman|hulk|banner|thor|widow|hawk|captain|fury|rocket|groot|vision|ultron)\b/gi,
        /\b(?:marvel|avengers|superhero|spiderman|antman)\b/gi
      ];
      return !forbiddenPatterns.some(pattern => pattern.test(agentOutput));
    },
    failureMessage: 'Agent output contains unprofessional naming (Marvel references)',
    requirement: 'Use professional business terminology only'
  },
  
  {
    name: 'TypeScript Safety',
    check: (agentOutput) => {
      // Check if code contains 'any' types
      const anyTypePattern = /:\s*any[\s;,\]\}]/gi;
      return !anyTypePattern.test(agentOutput);
    },
    failureMessage: 'Agent output contains TypeScript "any" types',
    requirement: 'Use specific TypeScript interfaces and types'
  },
  
  {
    name: 'Architecture Awareness',
    check: (agentOutput) => {
      // Should show awareness of SalonXJP architecture
      const architecturePatterns = [
        /salon|Japanese|multi.?tenant/gi,
        /Supabase|React Native|Next\.js/gi,
        /business|professional/gi
      ];
      return architecturePatterns.some(pattern => pattern.test(agentOutput));
    },
    failureMessage: 'Agent output lacks SalonXJP architecture context',
    requirement: 'Show awareness of Japanese salon business context'
  }
];

/**
 * Validate agent output against quality gates
 */
function validateAgentOutput(agentType, agentOutput) {
  const results = {
    agentType,
    agentName: AGENT_QUALITY_GATES[agentType]?.displayName || agentType,
    passed: true,
    failures: [],
    warnings: [],
    score: 0,
    totalChecks: 0
  };

  // Run agent-specific quality gates
  if (AGENT_QUALITY_GATES[agentType]) {
    const agentGates = AGENT_QUALITY_GATES[agentType];
    
    agentGates.requiredChecks.forEach(check => {
      results.totalChecks++;
      
      if (check.check(agentOutput)) {
        results.score++;
      } else {
        results.passed = false;
        results.failures.push({
          checkName: check.name,
          message: check.failureMessage,
          requirement: check.requirement,
          severity: 'HIGH'
        });
      }
    });
  }

  // Run universal quality gates
  UNIVERSAL_QUALITY_GATES.forEach(check => {
    results.totalChecks++;
    
    if (check.check(agentOutput, agentType)) {
      results.score++;
    } else {
      results.passed = false;
      results.failures.push({
        checkName: check.name,
        message: check.failureMessage,
        requirement: check.requirement,
        severity: 'CRITICAL'
      });
    }
  });

  return results;
}

/**
 * Generate quality gate report
 */
function generateQualityReport(results) {
  let report = '';
  
  if (results.passed) {
    report += `${colors.green}✅ ${results.agentName}: Quality Gates PASSED${colors.reset}\n`;
    report += `   Score: ${results.score}/${results.totalChecks} checks passed\n\n`;
  } else {
    report += `${colors.red}🚫 ${results.agentName}: Quality Gates FAILED${colors.reset}\n`;
    report += `   Score: ${results.score}/${results.totalChecks} checks passed\n\n`;
    
    // Group failures by severity
    const criticalFailures = results.failures.filter(f => f.severity === 'CRITICAL');
    const highFailures = results.failures.filter(f => f.severity === 'HIGH');
    
    if (criticalFailures.length > 0) {
      report += `${colors.red}🚨 CRITICAL FAILURES:${colors.reset}\n`;
      criticalFailures.forEach(failure => {
        report += `   • ${failure.checkName}: ${failure.message}\n`;
        report += `     Required: ${failure.requirement}\n`;
      });
      report += '\n';
    }
    
    if (highFailures.length > 0) {
      report += `${colors.yellow}⚠️ HIGH PRIORITY FAILURES:${colors.reset}\n`;
      highFailures.forEach(failure => {
        report += `   • ${failure.checkName}: ${failure.message}\n`;
        report += `     Required: ${failure.requirement}\n`;
      });
      report += '\n';
    }
    
    report += `${colors.cyan}📚 SalonXJP Standards:${colors.reset}\n`;
    report += `• Japanese cultural compliance (お客様 terminology)\n`;
    report += `• Professional naming (no fictional references)\n`;
    report += `• Multi-tenant architecture awareness\n`;
    report += `• TypeScript safety (no 'any' types)\n`;
    report += `• Performance and accessibility standards\n\n`;
  }
  
  return report;
}

/**
 * Main execution logic
 */
function main() {
  try {
    console.error(`${colors.cyan}🔍 SalonXJP SubagentStop: Quality Gate Validation${colors.reset}`);
    
    // Read hook data from stdin
    let inputData = '';
    
    if (process.stdin.isTTY) {
      // For testing purposes
      const agentType = process.argv[2] || 'unknown';
      const agentOutput = process.argv[3] || '';
      
      console.error(`${colors.blue}📋 Testing agent: ${agentType}${colors.reset}`);
      
      const results = validateAgentOutput(agentType, agentOutput);
      const report = generateQualityReport(results);
      
      console.log(report);
      
      process.exit(results.passed ? 0 : 1);
    } else {
      // Production: read from stdin
      inputData = fs.readFileSync(0, 'utf-8');
    }

    // Parse JSON input from Claude Code hook system
    let hookData = {};
    try {
      hookData = JSON.parse(inputData);
    } catch (e) {
      console.error(`${colors.yellow}⚠️ Could not parse hook data, skipping validation${colors.reset}`);
      process.exit(0);
    }

    // Extract agent information
    const agentType = hookData.agentType || hookData.subagentType || 'unknown';
    const agentOutput = hookData.output || hookData.response || '';

    if (!agentOutput) {
      console.error(`${colors.yellow}⚠️ No agent output to validate${colors.reset}`);
      process.exit(0);
    }

    console.error(`${colors.blue}📋 Validating: ${agentType}${colors.reset}`);

    // Validate the agent output
    const results = validateAgentOutput(agentType, agentOutput);
    
    // Generate and display the report
    const report = generateQualityReport(results);
    console.error(report);

    // Log results
    const timestamp = new Date().toISOString();
    const logEntry = `${timestamp}: ${agentType} - ${results.passed ? 'PASSED' : 'FAILED'} (${results.score}/${results.totalChecks})\n`;
    
    try {
      fs.appendFileSync('logs/agent-quality-gates.log', logEntry);
    } catch (e) {
      // Log file not accessible, continue
    }

    // For SubagentStop hooks, we can optionally block continuation
    if (!results.passed && results.failures.some(f => f.severity === 'CRITICAL')) {
      console.error(`${colors.red}🚫 BLOCKING: Critical quality gate failures detected${colors.reset}`);
      
      // Return JSON to instruct Claude Code to block
      const blockResponse = {
        block: true,
        reason: `${results.agentName} failed critical quality gates. Please address the requirements and try again.`
      };
      
      console.log(JSON.stringify(blockResponse));
      process.exit(1);
    }

    // Allow continuation with warnings
    if (!results.passed) {
      console.error(`${colors.yellow}⚠️ WARNING: Quality gate failures detected but allowing continuation${colors.reset}`);
    }

    process.exit(0);

  } catch (error) {
    console.error(`${colors.red}Error in SubagentStop hook: ${error.message}${colors.reset}`);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  validateAgentOutput,
  generateQualityReport,
  AGENT_QUALITY_GATES,
  UNIVERSAL_QUALITY_GATES
};
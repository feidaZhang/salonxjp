#!/usr/bin/env node

/**
 * SalonXJP Japanese Cultural Compliance Validator (ENHANCED 5-PHASE PRECISION)
 *
 * This hook enforces Japanese business terminology ONLY in UI/user-facing contexts
 * using a sophisticated 5-phase precision targeting system.
 *
 * PRECISION PHASES:
 * Phase 1: File-level exemptions (API, services, types, tests, configs)
 * Phase 2: Technical context detection (database fields, imports, services)
 * Phase 3: UI-specific positive matching (React/Flutter components, user messages)
 * Phase 4: String content analysis (distinguish identifiers from user text)
 * Phase 5: Escape mechanisms (comment-based overrides)
 *
 * EXAMPLES:
 * ✅ ALLOWED (Technical): customer_id, CustomerService, import {Customer}
 * ❌ BLOCKED (UI): <Text>Welcome customer</Text> → Must use お客様
 *
 * Exit codes:
 * 0 - Pass (cultural compliance met)
 * 2 - Block (UI violations found)
 *
 * Usage: Called automatically by Claude Code PreToolUse hooks
 */

const fs = require("fs");
const path = require("path");

// ANSI colors for output
const colors = {
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
  reset: "\x1b[0m",
  bold: "\x1b[1m",
};

// Japanese Cultural Compliance Rules
const CULTURAL_RULES = {
  // Critical terminology violations (BLOCKED)
  forbiddenCustomerTerms: [
    {
      pattern: /\b(customer|customers)\b/gi,
      replacement: "お客様",
      context: "Customer terminology",
      severity: "CRITICAL",
    },
    {
      pattern: /\b(client|clients)\b/gi,
      replacement: "お客様",
      context: "Client terminology",
      severity: "CRITICAL",
    },
    {
      pattern: /\buser(?!_id|Id|name|Name|Agent|Data|Profile)\b/gi,
      replacement: "お客様",
      context: "User terminology (UI contexts)",
      severity: "CRITICAL",
    },
  ],

  // Error message compliance
  improperErrorMessages: [
    {
      pattern: /\b(error occurred|error|failed)\b/gi,
      replacement: "申し訳ございません",
      context: "Error message politeness",
      severity: "CRITICAL",
    },
    {
      pattern: /\b(invalid|wrong|bad)\b/gi,
      replacement: "正しくありません",
      context: "Polite error messaging",
      severity: "WARNING",
    },
  ],

  // Date format validation
  improperDateFormats: [
    {
      pattern: /\b\d{1,2}\/\d{1,2}\/\d{4}\b/g,
      replacement: "YYYY年MM月DD日",
      context: "Date format",
      severity: "CRITICAL",
    },
    {
      pattern: /\b\d{4}-\d{1,2}-\d{1,2}\b/g,
      replacement: "YYYY年MM月DD日",
      context: "Date format (consider Japanese format for UI)",
      severity: "WARNING",
    },
  ],

  // Currency format checks
  currencyFormats: [
    {
      pattern: /\$\d+/g,
      replacement: "¥",
      context: "Currency format",
      severity: "WARNING",
    },
  ],
};

// File types to validate
const SUPPORTED_EXTENSIONS = [
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".dart",
  ".json",
  ".md",
];

// =============================================================================
// PHASE 1: FILE-LEVEL EXEMPTIONS - Skip entire technical files
// =============================================================================
const EXEMPT_FILE_PATTERNS = [
  // Database & API layers
  /\/api\/.*\.ts$/,                      // API route files
  /\/services\/.*\.ts$/,                 // Service layer files
  /\/lib\/.*\.ts$/,                      // Utility libraries
  /\/types\/.*\.ts$/,                    // Type definition files
  /\/models\/.*\.ts$/,                   // Database models
  /\/schemas\/.*\.ts$/,                  // Validation schemas
  /\/utils\/.*\.ts$/,                    // Utility functions
  
  // Configuration & setup
  /\/config\/.*\.(ts|js)$/,              // Configuration files
  /\/constants\/.*\.ts$/,                // Constant definitions
  /\.config\.(ts|js)$/,                  // Any config files
  /\.env/,                               // Environment files
  /next\.config\./,                      // Next.js configs
  /tailwind\.config\./,                  // Tailwind configs
  
  // Testing infrastructure
  /\/.*\.test\.(ts|tsx|js|jsx)$/,        // Test files
  /\/.*\.spec\.(ts|tsx|js|jsx)$/,        // Spec files
  /\/mock.*\.(ts|js)$/,                  // Mock data files
  /\/fixtures\/.*\.(ts|js)$/,            // Test fixtures
  /\/.*__tests__\/.*\.(ts|tsx|js|jsx)$/, // Test directories
  
  // Build & tooling
  /webpack\..*\.js$/,                    // Webpack configs
  /\.eslintrc\..*$/,                     // ESLint configs
  /jest\.config\..*$/,                   // Jest configs
  /babel\.config\..*$/,                  // Babel configs
];

function shouldSkipFile(filePath) {
  if (!filePath) return false;
  return EXEMPT_FILE_PATTERNS.some(pattern => pattern.test(filePath));
}

// =============================================================================
// PHASE 2: ENHANCED CONTEXT DETECTION - Technical vs UI contexts
// =============================================================================
const TECHNICAL_CONTEXT_PATTERNS = [
  // Database/API contexts
  /(?:interface|type|class)\s+\w*[Cc]ustomer/,     // Type definitions
  /(?:from|into|table)\s*\(\s*['"`]customers/,    // Database queries
  /\/api\/.*customers/,                           // API endpoints in URLs
  /import.*from.*customer/i,                      // Import statements
  /export.*customer.*from/i,                      // Export statements
  
  // Object/variable contexts  
  /\w+_(?:id|key|ref|index|count|data|info)/,     // Technical suffixes
  /const\s+\w*[Cc]ustomer(?:Service|API|Utils|Manager|Handler)/,  // Service/utility classes
  /function\s+\w*[Cc]ustomer\w*\(/,               // Function definitions
  /\w*[Cc]ustomer\w*\s*[:=]\s*\w*\(/,            // Method assignments
  
  // Configuration contexts
  /(?:TABLE_|API_|ROUTE_|ENDPOINT_|DB_)\w*[Cc]ustomer/i,  // Constants
  /\.(?:customers?|users?|clients?)\b/,                   // Dot notation access
  /supabase\.from\s*\(\s*['"`]customer/,                 // Supabase queries
  
  // Schema and migration contexts
  /CREATE\s+TABLE.*customer/i,                     // SQL DDL
  /ALTER\s+TABLE.*customer/i,                      // SQL alterations
  /(?:varchar|text|integer).*customer/i,           // Column definitions
];

function isTechnicalContext(line, surroundingLines) {
  // Check current line
  if (TECHNICAL_CONTEXT_PATTERNS.some(pattern => pattern.test(line))) {
    return true;
  }
  
  // Check surrounding context (±2 lines)
  const contextBlock = surroundingLines.join('\n');
  return TECHNICAL_CONTEXT_PATTERNS.some(pattern => pattern.test(contextBlock));
}

// =============================================================================
// PHASE 3: UI-SPECIFIC POSITIVE MATCHING - High-confidence UI contexts
// =============================================================================
const UI_SPECIFIC_PATTERNS = [
  // React/Flutter components (high confidence)
  /(?:<Text[^>]*>|Text\s*\()\s*[^<]*(?:customer|user|client)/i,
  /(?:<Label[^>]*>|Label\s*\()\s*[^<]*(?:customer|user|client)/i,
  /(?:<Button[^>]*(?:title|children)\s*=|Button\s*\([^)]*(?:title|text)\s*:)\s*['"`][^'"]*(?:customer|user|client)/i,
  /(?:title|label|placeholder|hint)\s*[:=]\s*['"`][^'"]*(?:customer|user|client)/i,
  
  // User-facing messages (high confidence)
  /(?:toast|alert|notification|message|confirm)\s*\.\s*\w+\s*\(\s*['"`][^'"]*(?:customer|user|client)/i,
  /(?:error|success|warning|info|danger)\s*[:=]\s*['"`][^'"]*(?:customer|user|client)/i,
  
  // Form configurations (medium confidence)
  /(?:formData|formConfig|validation|schema).*['"`][^'"]*(?:customer|user|client)/i,
  
  // Menu/navigation (medium confidence)  
  /(?:menuItems?|navigation|routes?|breadcrumb).*['"`][^'"]*(?:customer|user|client)/i,
  
  // Accessibility and semantic elements
  /(?:aria-label|accessibilityLabel|semanticsLabel)\s*[:=]\s*['"`][^'"]*(?:customer|user|client)/i,
  /(?:alt|title)\s*=\s*['"`][^'"]*(?:customer|user|client)/i,
];

function isDefinitelyUIContext(line, surroundingLines) {
  const contextBlock = [line, ...surroundingLines].join('\n');
  return UI_SPECIFIC_PATTERNS.some(pattern => pattern.test(contextBlock));
}

// =============================================================================
// PHASE 4: STRING CONTENT ANALYSIS - Distinguish identifiers from user text
// =============================================================================
function analyzeStringContent(line) {
  const stringPattern = /(['"`])([^'"]*(?:customer|user|client)[^'"]*?)\1/gi;
  const stringMatches = [...line.matchAll(stringPattern)];
  
  const violations = [];
  
  stringMatches.forEach(stringMatch => {
    const stringContent = stringMatch[2];
    
    // Skip if it's clearly a technical identifier
    if (/^\w+_\w+$/.test(stringContent)) return;           // snake_case IDs (customer_id)
    if (/^[a-z]+[A-Z]\w*$/.test(stringContent)) return;    // camelCase identifiers (customerData)
    if (/^\/api\//.test(stringContent)) return;           // API paths (/api/customers)
    if (/^\w+Service$/.test(stringContent)) return;       // Service names (CustomerService)
    if (/^\w+(?:API|Utils|Manager)$/.test(stringContent)) return;  // Technical classes
    if (/^[a-z_]+$/.test(stringContent) && stringContent.length < 15) return;  // Short technical terms
    
    // This looks like user-facing text - should be checked
    if (/^[A-Z]/.test(stringContent)) {      // Capitalized (likely UI)
      violations.push({
        match: stringMatch[0],
        content: stringContent,
        confidence: 'HIGH',
        reason: 'Capitalized text (likely UI)'
      });
    } else if (/\s/.test(stringContent)) {   // Contains spaces (likely UI)
      violations.push({
        match: stringMatch[0],
        content: stringContent,
        confidence: 'HIGH',
        reason: 'Contains spaces (likely user text)'
      });
    } else if (stringContent.length > 20) { // Long text (likely UI)
      violations.push({
        match: stringMatch[0],
        content: stringContent,
        confidence: 'MEDIUM',
        reason: 'Long text (likely description)'
      });
    }
  });
  
  return violations;
}

// =============================================================================
// PHASE 5: ESCAPE MECHANISMS - Comment-based overrides
// =============================================================================
const ESCAPE_PATTERNS = [
  // Comment-based escapes
  /\/\/\s*@cultural-compliance-ignore/,
  /\/\*\s*@ignore-cultural\s*\*\//,
  /\/\/\s*@technical-field/,
  
  // Technical annotation comments
  /\/\/\s*(?:Database|API|Technical|Internal|Schema)/i,
  /\/\*\s*(?:Database|API|Technical|Internal|Schema).*\*\//i,
];

function hasEscapeAnnotation(line, lineNumber, allLines) {
  // Check current line
  if (ESCAPE_PATTERNS.some(pattern => pattern.test(line))) return true;
  
  // Check previous line (common pattern)
  if (lineNumber > 0 && ESCAPE_PATTERNS.some(pattern => pattern.test(allLines[lineNumber - 1]))) {
    return true;
  }
  
  // Check next line (less common but valid)
  if (lineNumber < allLines.length - 1 && ESCAPE_PATTERNS.some(pattern => pattern.test(allLines[lineNumber + 1]))) {
    return true;
  }
  
  return false;
}

// =============================================================================
// NEW 5-PHASE PRECISION VALIDATION SYSTEM
// =============================================================================

/**
 * Enhanced UI context detection using 5-phase system
 * Only returns true for high-confidence UI contexts
 */
function isPreciseUIContext(line, lineNumber, allLines, filePath) {
  // Phase 1: File-level exemption (skip entire files)
  if (shouldSkipFile(filePath)) {
    return false;
  }
  
  // Phase 5: Escape mechanism check
  if (hasEscapeAnnotation(line, lineNumber, allLines)) {
    return false;
  }
  
  // Get surrounding context
  const surroundingLines = allLines.slice(
    Math.max(0, lineNumber - 2), 
    Math.min(allLines.length, lineNumber + 3)
  );
  
  // Phase 2: Technical context check (skip if technical)
  if (isTechnicalContext(line, surroundingLines)) {
    return false;
  }
  
  // Phase 3: UI context check (only proceed if UI-facing)
  if (!isDefinitelyUIContext(line, surroundingLines)) {
    return false;
  }
  
  // Phase 4: String content analysis (final validation)
  const stringViolations = analyzeStringContent(line);
  return stringViolations.length > 0;
}

/**
 * Precision validation for a single rule set using 5-phase system
 * Only flags violations in confirmed UI contexts
 */
function validateRuleSetPrecision(content, rules, ruleSetName, filePath) {
  const violations = [];
  const lines = content.split("\n");

  rules.forEach((rule) => {
    let match;
    const globalPattern = new RegExp(rule.pattern.source, rule.pattern.flags);

    lines.forEach((line, lineIndex) => {
      const lineNumber = lineIndex + 1;

      // Reset lastIndex for global patterns
      globalPattern.lastIndex = 0;

      while ((match = globalPattern.exec(line)) !== null) {
        // Use precision UI context detection for ALL rules
        if (!isPreciseUIContext(line, lineIndex, lines, filePath)) {
          // Skip - not in UI context or is technical/exempt
          globalPattern.lastIndex = match.index + match[0].length;
          continue;
        }

        // Additional verification for customer terminology
        if (rule.context.includes("Customer terminology") || rule.context.includes("User terminology")) {
          const stringAnalysis = analyzeStringContent(line);
          const hasRelevantViolation = stringAnalysis.some(v => 
            v.match.includes(match[0]) && v.confidence !== 'LOW'
          );
          
          if (!hasRelevantViolation) {
            globalPattern.lastIndex = match.index + match[0].length;
            continue;
          }
        }

        violations.push({
          rule: ruleSetName,
          pattern: rule.pattern,
          match: match[0],
          replacement: rule.replacement,
          context: rule.context,
          severity: rule.severity,
          line: lineNumber,
          lineContent: line.trim(),
          column: match.index + 1,
          confidence: 'HIGH', // All violations that reach here are high-confidence
          reason: 'Confirmed UI context via 5-phase analysis'
        });

        // Prevent infinite loops with zero-width matches
        if (match.index === globalPattern.lastIndex) {
          globalPattern.lastIndex++;
        }
      }
    });
  });

  return violations;
}

/**
 * Enhanced main validation function with 5-phase precision system
 * Only validates files and contexts that are definitely UI-facing
 */
function validateCulturalCompliance(filePath, content) {
  // Phase 1: File-level exemption check first
  if (shouldSkipFile(filePath)) {
    console.log(`${colors.green}✓ Skipping technical file: ${path.basename(filePath)}${colors.reset}`);
    return [];
  }

  const allViolations = [];

  // Validate each rule set with precision targeting
  const customerViolations = validateRuleSetPrecision(
    content,
    CULTURAL_RULES.forbiddenCustomerTerms,
    "Customer Terminology",
    filePath,
  );
  const errorViolations = validateRuleSetPrecision(
    content,
    CULTURAL_RULES.improperErrorMessages,
    "Error Messages",
    filePath,
  );
  const dateViolations = validateRuleSetPrecision(
    content,
    CULTURAL_RULES.improperDateFormats,
    "Date Formats",
    filePath,
  );
  const currencyViolations = validateRuleSetPrecision(
    content,
    CULTURAL_RULES.currencyFormats,
    "Currency Formats",
    filePath,
  );

  allViolations.push(
    ...customerViolations,
    ...errorViolations,
    ...dateViolations,
    ...currencyViolations,
  );

  // Log precision targeting stats
  if (allViolations.length === 0) {
    console.log(`${colors.cyan}✓ Precision targeting: No UI violations found in ${path.basename(filePath)}${colors.reset}`);
  } else {
    console.log(`${colors.yellow}⚠ Precision targeting: ${allViolations.length} UI-specific violations found${colors.reset}`);
  }

  return allViolations;
}

/**
 * Extract file path from Claude Code tool input or command line
 */
function extractFilePath() {
  // Check command line arguments first
  if (process.argv.length > 2) {
    return process.argv[2];
  }

  // Try to read from stdin (Claude Code hook)
  try {
    const input = fs.readFileSync(process.stdin.fd, "utf-8");
    if (input.trim()) {
      const parsed = JSON.parse(input);
      return parsed.tool_input?.file_path || parsed.file_path || null;
    }
  } catch (error) {
    // Ignore parsing errors
  }

  return null;
}

/**
 * Check if file should be validated for cultural compliance
 */
function shouldValidateFile(filePath) {
  if (!filePath || !fs.existsSync(filePath)) {
    return false;
  }

  const ext = path.extname(filePath).toLowerCase();
  return SUPPORTED_EXTENSIONS.includes(ext);
}

/**
 * Generate cultural compliance report
 */
function generateReport(filePath, violations) {
  const filename = path.basename(filePath);
  const criticalViolations = violations.filter(
    (v) => v.severity === "CRITICAL",
  );
  const warningViolations = violations.filter((v) => v.severity === "WARNING");

  console.log(
    `${colors.cyan}🎌 Japanese Cultural Compliance Validator (5-Phase Precision)${colors.reset}`,
  );
  console.log(`📁 Validating: ${colors.bold}${filename}${colors.reset}`);

  if (violations.length === 0) {
    console.log(
      `${colors.green}✅ All cultural compliance checks passed!${colors.reset}`,
    );
    console.log(
      `${colors.cyan}🎌 お疲れ様です！Proper Japanese business standards maintained.${colors.reset}`,
    );
    return 0;
  }

  // Report critical violations
  if (criticalViolations.length > 0) {
    console.log(
      `\n${colors.red}🚨 CRITICAL UI Cultural Violations (${criticalViolations.length}):${colors.reset}`,
    );

    criticalViolations.forEach((violation, index) => {
      console.log(
        `   ${index + 1}. ${violation.context} - Line ${violation.line}`,
      );
      console.log(
        `      ${colors.yellow}${violation.lineContent}${colors.reset}`,
      );
      console.log(
        `      ${colors.red}Issue: ${violation.match}${colors.reset}`,
      );
      console.log(
        `      ${colors.cyan}Fix: Use "${violation.replacement}" instead${colors.reset}`,
      );
      if (violation.reason) {
        console.log(
          `      ${colors.blue}Confidence: ${violation.confidence} (${violation.reason})${colors.reset}`,
        );
      }
      console.log("");
    });
  }

  // Report warnings
  if (warningViolations.length > 0) {
    console.log(
      `${colors.yellow}⚠️  Cultural Warnings (${warningViolations.length}):${colors.reset}`,
    );

    warningViolations.forEach((violation, index) => {
      console.log(
        `   ${index + 1}. ${violation.context} - Line ${violation.line}`,
      );
      console.log(
        `      ${colors.yellow}${violation.lineContent}${colors.reset}`,
      );
      console.log(
        `      ${colors.yellow}Consider: ${violation.replacement}${colors.reset}`,
      );
      console.log("");
    });
  }

  // Cultural guidance
  console.log(`${colors.blue}🎯 SalonXJP Cultural Standards (UI-Only):${colors.reset}`);
  console.log(
    `${colors.cyan}   • Always use "お客様" for customers in UI contexts${colors.reset}`,
  );
  console.log(
    `${colors.cyan}   • Use polite keigo "申し訳ございません" for errors${colors.reset}`,
  );
  console.log(
    `${colors.cyan}   • Prefer Japanese date format "YYYY年MM月DD日" in UI${colors.reset}`,
  );
  console.log(
    `${colors.cyan}   • Use "¥" for Japanese currency display${colors.reset}`,
  );
  console.log(
    `${colors.green}   • Technical fields like customer_id are ignored${colors.reset}`,
  );

  // Return appropriate exit code
  if (criticalViolations.length > 0) {
    console.log(
      `${colors.red}🚫 BLOCKED: Fix critical UI cultural violations before proceeding${colors.reset}`,
    );
    console.log(
      `${colors.yellow}📋 SalonXJP Standard: Japanese cultural compliance in UI is mandatory${colors.reset}`,
    );
    return 2; // Block
  } else {
    console.log(
      `${colors.yellow}💡 Consider addressing cultural warnings for better UX${colors.reset}`,
    );
    return 0; // Pass with warnings
  }
}

/**
 * Main execution function
 */
function main() {
  const filePath = extractFilePath();

  if (!filePath) {
    console.log(
      `${colors.yellow}⚠️  No file path provided, skipping cultural compliance validation${colors.reset}`,
    );
    process.exit(0);
  }

  if (!shouldValidateFile(filePath)) {
    console.log(
      `${colors.green}✅ Skipping non-validatable file: ${path.basename(filePath)}${colors.reset}`,
    );
    process.exit(0);
  }

  try {
    const content = fs.readFileSync(filePath, "utf-8");
    const violations = validateCulturalCompliance(filePath, content);
    const exitCode = generateReport(filePath, violations);
    process.exit(exitCode);
  } catch (error) {
    console.log(
      `${colors.red}❌ Error reading file: ${error.message}${colors.reset}`,
    );
    process.exit(0); // Don't block on file read errors
  }
}

// Handle different invocation methods
if (require.main === module) {
  main();
}

module.exports = { 
  validateCulturalCompliance, 
  CULTURAL_RULES,
  // Export new precision functions for testing
  shouldSkipFile,
  isTechnicalContext,
  isDefinitelyUIContext,
  analyzeStringContent,
  hasEscapeAnnotation,
  isPreciseUIContext
};
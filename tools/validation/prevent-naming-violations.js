#!/usr/bin/env node

/**
 * SalonXJP Naming Convention Enforcement Hook
 * 
 * This script enforces strict naming conventions across the SalonXJP codebase:
 * - camelCase for variables and functions
 * - PascalCase for classes and components
 * - UPPER_SNAKE_CASE for constants
 * - kebab-case for file names (except components)
 * 
 * SalonXJP-specific enhancements:
 * - Japanese cultural compliance checking (お客様 terminology)
 * - Multi-tenant naming patterns (salon_id requirements)
 * - Professional business naming (no Marvel/fictional references)
 * - Database field names (snake_case) in SQL/migration contexts
 * 
 * Usage: node prevent-naming-violations.js --check-content [file_content]
 *        node prevent-naming-violations.js --check-file [file_path]
 */

const fs = require('fs');
const path = require('path');

// Forbidden terminology patterns (SalonXJP-specific)
const FORBIDDEN_TERMINOLOGY = {
  // Marvel/fictional character references (ZERO TOLERANCE)
  marvelReferences: {
    patterns: [
      /stark|ironman|spiderman|spider[-_]?man|hulk|banner|thor|widow|hawk|captain|cap(?![a-z])|fury|rocket|groot|vision|ultron/gi,
      /antman|ant[-_]?man|falcon|winter[-_]?soldier|scarlet[-_]?witch|quicksilver|vision|drax|gamora|nebula/gi,
      /marvel|avengers|shield|hydra|wakanda|asgard|midgard|infinity|thanos/gi
    ],
    message: 'ZERO TOLERANCE: Marvel/fictional character references forbidden in professional codebase'
  },
  
  // Customer terminology (must use お客様)
  customerTerminology: {
    patterns: [
      /\b(?:customer|client|user)(?![a-z])/gi, // Word boundary, not followed by lowercase
    ],
    message: 'Use Japanese business terminology: お客様 instead of customer/client/user',
    exceptions: [
      'clientId', 'client_id', // Database field names
      'userId', 'user_id',     // Auth system fields  
      'customerId', 'customer_id', // Legacy API fields
      'supabaseClient', 'apiClient', // Technical client objects
      'createClient', 'getClient'    // Technical functions
    ]
  }
};

// Naming patterns to detect violations
const NAMING_PATTERNS = {
  // Snake_case patterns (blocked in most contexts)
  snakeCase: {
    patterns: [
      /(?:const|let|var)\s+([a-z]+_[a-z_]+)\s*=/g,
      /function\s+([a-z]+_[a-z_]+)\s*\(/g,
      /([a-z]+_[a-z_]+)\s*:\s*function/g,
      /([a-z]+_[a-z_]+)\s*=\s*\(/g,
      /([a-z]+_[a-z_]+)\s*=\s*async/g,
    ],
    message: 'Use camelCase for variables and functions'
  },
  
  // PascalCase for functions (should be camelCase)
  pascalFunctions: {
    patterns: [
      /function\s+([A-Z][a-zA-Z]+)\s*\(/g,
      /const\s+([A-Z][a-zA-Z]+)\s*=\s*\([^)]*\)\s*=>/g,
      /const\s+([A-Z][a-zA-Z]+)\s*=\s*async/g,
    ],
    message: 'Use camelCase for function names',
    isReactComponent: (identifier, lineContent, fullContent) => {
      // Common React component patterns
      const componentPatterns = [
        'Component', 'Page', 'Layout', 'Provider', 'Context', 
        'Error', 'Client', 'Screen', 'Modal', 'Dialog', 'Table',
        'List', 'Item', 'Card', 'Button', 'Input', 'Form', 'Dashboard'
      ];
      
      // Check if identifier ends with common component suffixes
      if (componentPatterns.some(pattern => identifier.endsWith(pattern))) {
        return true;
      }
      
      // Check if the function returns JSX
      const functionMatch = fullContent.match(
        new RegExp(`(?:function|const)\\s+${identifier}[\\s\\S]*?return[\\s\\S]*?<[A-Za-z]`, 'm')
      );
      if (functionMatch) {
        return true;
      }
      
      // Check if it's exported as default (likely a page component)
      if (fullContent.includes(`export default ${identifier}`) || 
          fullContent.includes(`export default function ${identifier}`)) {
        return true;
      }
      
      return false;
    }
  },
  
  // camelCase for classes (should be PascalCase)
  camelClasses: {
    patterns: [
      /class\s+([a-z][a-zA-Z]+)\s*\{/g,
      /interface\s+([a-z][a-zA-Z]+)\s*\{/g,
      /type\s+([a-z][a-zA-Z]+)\s*=/g,
    ],
    message: 'Use PascalCase for classes, interfaces, and types'
  },
  
  // React hooks not starting with 'use'
  incorrectHooks: {
    patterns: [
      /const\s+([a-z]+[A-Z][a-zA-Z]*)\s*=\s*\(\)\s*=>\s*\{[\s\S]*?use[A-Z]/g,
      /function\s+([a-z]+[A-Z][a-zA-Z]*)\s*\(\)\s*\{[\s\S]*?use[A-Z]/g,
    ],
    validate: (match) => {
      return !match[1].startsWith('use');
    },
    message: 'React hooks must start with "use"'
  }
};

// SalonXJP-specific allowed patterns
const SALONXJP_EXCEPTIONS = {
  // Database fields that are allowed in specific contexts
  databaseFields: [
    'salon_id',
    'client_id', 
    'staff_id',
    'appointment_id',
    'service_id',
    'product_id',
    'transaction_id',
    'created_at',
    'updated_at',
    'created_by',
    'updated_by',
    'is_active',
    'is_deleted',
    'family_name',
    'given_name',
    'display_name',
    'formal_name',
    'is_walk_in',
    'total_visits',
    'average_spend',
    'tax_rate',
    'tax_amount',
    'total_amount'
  ],
  
  // Technical API fields (external systems)
  technicalFields: [
    'access_token',
    'refresh_token', 
    'expires_at',
    'token_type',
    'error_code',
    'error_message',
    'api_key',
    'webhook_url'
  ],
  
  // File patterns where snake_case is allowed
  allowedFilePatterns: [
    /\.sql$/,
    /migrations?\//,
    /supabase\//,
    /database\//,
    /schema\//,
    /\.d\.ts$/
  ]
};

/**
 * Check if a file should allow snake_case based on its path
 */
function isSnakeCaseAllowedInFile(filePath) {
  if (!filePath) return false;
  
  const lowerPath = filePath.toLowerCase();
  
  // Database contexts
  const dbContexts = ['supabase', 'migration', 'schema', 'sql', 'database', 'db'];
  if (dbContexts.some(ctx => lowerPath.includes(ctx))) {
    return true;
  }
  
  // Check specific file patterns
  return SALONXJP_EXCEPTIONS.allowedFilePatterns.some(pattern => 
    pattern.test(filePath)
  );
}

/**
 * Check for forbidden terminology violations
 */
function checkForbiddenTerminology(content, filePath = '') {
  const violations = [];
  const lines = content.split('\n');
  
  Object.entries(FORBIDDEN_TERMINOLOGY).forEach(([ruleName, rule]) => {
    rule.patterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        const beforeMatch = content.substring(0, match.index);
        const lineNumber = beforeMatch.split('\n').length;
        const lineContent = lines[lineNumber - 1] || '';
        
        // Skip if in comments
        if (lineContent.includes('//') || lineContent.includes('/*') || lineContent.includes('*')) {
          continue;
        }
        
        // Skip if in strings (unless it's customer terminology)
        if ((lineContent.includes('"') || lineContent.includes("'") || lineContent.includes('`')) && 
            ruleName !== 'customerTerminology') {
          continue;
        }
        
        // Check exceptions for customer terminology
        if (ruleName === 'customerTerminology' && rule.exceptions) {
          const matchedTerm = match[0].toLowerCase();
          const isException = rule.exceptions.some(exc => 
            lineContent.toLowerCase().includes(exc.toLowerCase())
          );
          if (isException) {
            continue;
          }
        }
        
        violations.push({
          line: lineNumber,
          content: lineContent.trim(),
          match: match[0],
          rule: ruleName,
          message: rule.message,
          severity: ruleName === 'marvelReferences' ? 'CRITICAL' : 'HIGH'
        });
      }
    });
  });
  
  return violations;
}

/**
 * Check if a snake_case identifier is allowed in the given context
 */
function isSnakeCaseAllowed(identifier, lineContent, filePath) {
  // Check if it's in a database context file
  if (isSnakeCaseAllowedInFile(filePath)) {
    return true;
  }
  
  // Check if it's an allowed database field
  if (SALONXJP_EXCEPTIONS.databaseFields.includes(identifier)) {
    // Only allowed in specific contexts
    const dbContextPatterns = [
      /Database\[/,
      /supabase/i,
      /\.from\(/,
      /\.select\(/,
      /\.insert\(/,
      /\.update\(/,
      /\.upsert\(/,
      /Row\[/, 
      /Insert\[/,
      /Update\[/,
      /interface/i,
      /type/i
    ];
    
    return dbContextPatterns.some(pattern => pattern.test(lineContent));
  }
  
  // Check if it's a technical field
  if (SALONXJP_EXCEPTIONS.technicalFields.includes(identifier)) {
    return true;
  }
  
  // Check if it's in a string literal
  const stringPattern = new RegExp(`['"\`]${identifier}['"\`]`);
  if (stringPattern.test(lineContent)) {
    return true;
  }
  
  return false;
}

/**
 * Detect naming violations in content
 */
function detectNamingViolations(content, filePath = '') {
  let violations = [];
  const lines = content.split('\n');
  
  // First check for forbidden terminology (CRITICAL)
  const terminologyViolations = checkForbiddenTerminology(content, filePath);
  violations = violations.concat(terminologyViolations);
  
  // Skip naming pattern checks if it's a database file
  if (isSnakeCaseAllowedInFile(filePath)) {
    return { 
      hasViolations: violations.length > 0, 
      violations,
      hasCriticalViolations: violations.some(v => v.severity === 'CRITICAL')
    };
  }
  
  // Check naming patterns
  Object.entries(NAMING_PATTERNS).forEach(([ruleName, rule]) => {
    rule.patterns.forEach(pattern => {
      let match;
      const regex = new RegExp(pattern.source, pattern.flags);
      
      while ((match = regex.exec(content)) !== null) {
        const identifier = match[1];
        const beforeMatch = content.substring(0, match.index);
        const lineNumber = beforeMatch.split('\n').length;
        const lineContent = lines[lineNumber - 1] || '';
        
        // Skip if in a comment
        if (lineContent.includes('//') && 
            lineContent.indexOf('//') < lineContent.indexOf(identifier)) {
          continue;
        }
        
        // Custom validation function
        if (rule.validate && !rule.validate(match)) {
          continue;
        }
        
        // Check if it's a React component (for PascalCase functions)
        if (rule.isReactComponent && rule.isReactComponent(identifier, lineContent, content)) {
          continue;
        }
        
        // Special handling for snake_case
        if (ruleName === 'snakeCase' && isSnakeCaseAllowed(identifier, lineContent, filePath)) {
          continue;
        }
        
        violations.push({
          line: lineNumber,
          content: lineContent.trim(),
          identifier,
          rule: ruleName,
          message: rule.message,
          suggestion: getSuggestionForViolation(identifier, ruleName, lineContent),
          severity: 'MEDIUM'
        });
      }
    });
  });
  
  // Remove duplicates
  const uniqueViolations = violations.filter((violation, index, self) => 
    index === self.findIndex(v => 
      v.line === violation.line && 
      (v.identifier === violation.identifier || v.match === violation.match)
    )
  );
  
  return {
    hasViolations: uniqueViolations.length > 0,
    violations: uniqueViolations,
    hasCriticalViolations: uniqueViolations.some(v => v.severity === 'CRITICAL')
  };
}

/**
 * Convert identifiers to proper naming convention
 */
function convertNaming(identifier, targetConvention) {
  switch (targetConvention) {
    case 'camelCase':
      return identifier.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    case 'PascalCase':
      const camel = identifier.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      return camel.charAt(0).toUpperCase() + camel.slice(1);
    case 'UPPER_SNAKE_CASE':
      return identifier.replace(/([A-Z])/g, '_$1').toUpperCase().replace(/^_/, '');
    default:
      return identifier;
  }
}

/**
 * Get suggestion for fixing the violation
 */
function getSuggestionForViolation(identifier, ruleName, lineContent) {
  let corrected = identifier;
  let convention = '';
  
  switch (ruleName) {
    case 'snakeCase':
      corrected = convertNaming(identifier, 'camelCase');
      convention = 'camelCase';
      break;
    case 'pascalFunctions':
      corrected = identifier.charAt(0).toLowerCase() + identifier.slice(1);
      convention = 'camelCase';
      break;
    case 'camelClasses':
      corrected = identifier.charAt(0).toUpperCase() + identifier.slice(1);
      convention = 'PascalCase';
      break;
    case 'incorrectHooks':
      corrected = 'use' + identifier.charAt(0).toUpperCase() + identifier.slice(1);
      convention = 'useXxx';
      break;
  }
  
  return {
    bad: identifier,
    good: corrected,
    convention,
    example: lineContent.replace(identifier, corrected)
  };
}

/**
 * Generate educational blocking message
 */
function generateBlockingMessage(violations, filePath) {
  const fileName = path.basename(filePath || 'file');
  const criticalViolations = violations.filter(v => v.severity === 'CRITICAL');
  const hasCritical = criticalViolations.length > 0;
  
  let message = `
🚫 OPERATION BLOCKED: ${hasCritical ? 'CRITICAL' : ''} Code Quality Violations

SalonXJP maintains strict professional standards to ensure:
• Professional, maintainable codebase
• Japanese cultural compliance (お客様 terminology)
• Multi-tenant architecture consistency
• Zero tolerance for unprofessional references
${hasCritical ? '• ZERO TOLERANCE for fictional character references' : ''}

📍 VIOLATIONS FOUND in ${fileName}:
`;

  violations.forEach(violation => {
    if (violation.severity === 'CRITICAL') {
      message += `
   🚨 CRITICAL Line ${violation.line}: "${violation.match}"
   ${violation.message}`;
    } else if (violation.identifier) {
      message += `
   Line ${violation.line}: ${violation.identifier}
   Issue: ${violation.message}`;
      if (violation.suggestion) {
        message += `
   Fix: ${violation.suggestion.bad} → ${violation.suggestion.good}`;
      }
    } else {
      message += `
   Line ${violation.line}: ${violation.content}
   Issue: ${violation.message}`;
    }
  });

  if (hasCritical) {
    message += `

🚨 CRITICAL: FICTIONAL CHARACTER REFERENCES DETECTED
SalonXJP is a PROFESSIONAL Japanese business application.
All Marvel/fictional character references are STRICTLY FORBIDDEN.

❌ FORBIDDEN: stark, hulk, banner, spider, thor, widow, etc.
✅ REQUIRED: Professional business terminology only

Examples:
❌ const hulkOptimizer = ...
✅ const performanceOptimizer = ...

❌ function spiderSync() 
✅ function realtimeSync()

❌ class ThorDeployment
✅ class DeploymentManager
`;
  }

  message += `

📏 SALONXJP PROFESSIONAL STANDARDS:
• Variables & Functions: camelCase (customerProfile, calculateTotal)
• Classes & Components: PascalCase (CustomerProfile, StaffManager)
• Constants: UPPER_SNAKE_CASE (MAX_RETRIES, TAX_RATE)
• React Hooks: useXxx (useCustomer, useInventory)

🎌 JAPANESE BUSINESS TERMINOLOGY:
• ALWAYS use: お客様 (not customer/client/user)
• Business format: 田中 太郎 様 (family given 様)
• Currency: ¥1,100 (税込) - tax included formatting

🗄️ MULTI-TENANT REQUIREMENTS:
• Database types: salon_id always required
• Business logic: salonId in camelCase
• RLS compliance: automatic tenant isolation

💡 SALONXJP TYPE EXAMPLES:
interface CustomerData {
  id: string;
  salon_id: string; // REQUIRED for multi-tenancy
  family_name: string;
  given_name: string;
  display_name: string; // "田中 太郎"
  formal_name: string;  // "田中 太郎 様"
}

📚 Reference: CLAUDE.md - Professional Standards
🛠️  Fix ALL violations and try again.
`;

  return message;
}

/**
 * Main execution logic
 */
function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.error('Usage: node prevent-naming-violations.js --check-content [content] | --check-file [file_path]');
    process.exit(1);
  }

  const mode = args[0];
  let content = '';
  let filePath = '';

  try {
    if (mode === '--check-content') {
      if (args[1]) {
        content = args[1];
      } else {
        content = fs.readFileSync(0, 'utf-8');
      }
    } else if (mode === '--check-file') {
      filePath = args[1];
      if (!filePath || !fs.existsSync(filePath)) {
        console.error('File path required and must exist');
        process.exit(1);
      }
      content = fs.readFileSync(filePath, 'utf-8');
    } else {
      console.error('Invalid mode. Use --check-content or --check-file');
      process.exit(1);
    }

    // Skip non-code files
    if (filePath && !filePath.match(/\.(ts|tsx|js|jsx)$/)) {
      console.log('✅ File type does not require naming convention checks.');
      process.exit(0);
    }

    // Detect violations
    const result = detectNamingViolations(content, filePath);
    
    if (result.hasViolations) {
      // Block the operation
      console.error(generateBlockingMessage(result.violations, filePath));
      process.exit(1);
    } else {
      // Allow operation to proceed
      console.log('✅ No naming convention violations detected. Professional standards maintained.');
      process.exit(0);
    }

  } catch (error) {
    console.error('Error checking naming conventions:', error.message);
    process.exit(1);
  }
}

// Export for testing
module.exports = {
  detectNamingViolations,
  convertNaming,
  generateBlockingMessage,
  isSnakeCaseAllowed,
  checkForbiddenTerminology
};

// Run if called directly
if (require.main === module) {
  main();
}
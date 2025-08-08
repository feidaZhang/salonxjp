#!/usr/bin/env node

/**
 * SalonXJP Professional Naming Standards Validator
 * 
 * This hook enforces professional naming conventions and prevents
 * fictional character references (Marvel, etc.) in code.
 * 
 * Exit codes:
 * 0 - Pass (professional naming standards met)
 * 2 - Block (naming violations detected)
 * 
 * Usage: Called automatically by Claude Code PreToolUse hooks
 */

const fs = require('fs');
const path = require('path');

// ANSI colors for output
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

// Professional naming standards
const NAMING_RULES = {
  // Forbidden fictional references (ZERO TOLERANCE)
  forbiddenReferences: {
    // Marvel characters and references
    marvel: [
      'stark', 'iron', 'hulk', 'thor', 'loki', 'spider', 'widow', 'hawkeye',
      'captain', 'america', 'falcon', 'winter', 'soldier', 'panther', 'marvel',
      'avenger', 'thanos', 'ultron', 'vision', 'wanda', 'strange', 'doctor',
      'antman', 'wasp', 'guardians', 'galaxy', 'rocket', 'groot', 'gamora',
      'starlord', 'drax', 'mantis', 'nebula', 'fury', 'shield', 'hydra'
    ],
    
    // DC characters
    dc: [
      'superman', 'batman', 'wonder', 'woman', 'flash', 'aquaman', 'cyborg',
      'lantern', 'arrow', 'supergirl', 'robin', 'joker', 'harley', 'quinn'
    ],
    
    // Other fictional references
    other: [
      'gandalf', 'frodo', 'aragorn', 'legolas', 'gimli', 'sauron',
      'vader', 'skywalker', 'solo', 'kenobi', 'yoda', 'palpatine',
      'potter', 'hermione', 'dumbledore', 'voldemort', 'snape'
    ]
  },
  
  // Required naming conventions
  conventions: {
    variables: {
      pattern: /^[a-z][a-zA-Z0-9]*$/,
      description: 'Variables must use camelCase',
      examples: ['customerData', 'salonId', 'appointmentList']
    },
    
    functions: {
      pattern: /^[a-z][a-zA-Z0-9]*$/,
      description: 'Functions must use camelCase',
      examples: ['calculateTotal', 'formatCustomerName', 'validateInput']
    },
    
    classes: {
      pattern: /^[A-Z][a-zA-Z0-9]*$/,
      description: 'Classes must use PascalCase',
      examples: ['CustomerService', 'AppointmentModal', 'StaffManager']
    },
    
    components: {
      pattern: /^[A-Z][a-zA-Z0-9]*$/,
      description: 'React components must use PascalCase',
      examples: ['CustomerList', 'DashboardScreen', 'POSTerminal']
    },
    
    constants: {
      pattern: /^[A-Z][A-Z0-9_]*$/,
      description: 'Constants must use UPPER_SNAKE_CASE',
      examples: ['MAX_RETRIES', 'API_BASE_URL', 'TAX_RATE']
    },
    
    hooks: {
      pattern: /^use[A-Z][a-zA-Z0-9]*$/,
      description: 'React hooks must start with "use" and use PascalCase',
      examples: ['useCustomer', 'useAppointments', 'useTabletLayout']
    }
  },
  
  // Business context requirements
  businessTerms: {
    preferred: [
      'salon', 'customer', 'appointment', 'staff', 'service', 'payment',
      'receipt', 'inventory', 'booking', 'schedule', 'treatment', 'pos',
      'dashboard', 'admin', 'tablet', 'mobile', 'web', 'api', 'database'
    ],
    
    discouraged: [
      'user', 'client', 'person', 'individual', 'entity', 'object',
      'thing', 'item', 'element', 'component' // when used generically
    ]
  },
  
  // File naming conventions
  fileNaming: {
    components: {
      pattern: /^[A-Z][a-zA-Z0-9]*\.(tsx?|jsx?)$/,
      description: 'Component files must use PascalCase'
    },
    
    utilities: {
      pattern: /^[a-z][a-zA-Z0-9]*\.(ts|js)$/,
      description: 'Utility files must use camelCase'
    },
    
    services: {
      pattern: /^[a-z][a-zA-Z0-9]*Service\.(ts|js)$/,
      description: 'Service files must end with "Service" and use camelCase'
    }
  }
};

function log(message, color = 'reset') {
  console.log(colors[color] + message + colors.reset);
}

function extractToolInput() {
  try {
    if (process.stdin.isTTY) {
      const filePath = process.argv[2];
      if (filePath) {
        return { file_path: filePath };
      }
      throw new Error('No file path provided');
    }
    
    const input = fs.readFileSync(0, 'utf8');
    return JSON.parse(input).tool_input || JSON.parse(input);
  } catch (error) {
    const filePath = process.env.CLAUDE_FILE_PATH || process.argv[2];
    if (filePath) {
      return { file_path: filePath };
    }
    throw error;
  }
}

function checkForbiddenReferences(content, violations) {
  const allForbidden = [
    ...NAMING_RULES.forbiddenReferences.marvel,
    ...NAMING_RULES.forbiddenReferences.dc,
    ...NAMING_RULES.forbiddenReferences.other
  ];
  
  allForbidden.forEach(term => {
    const regex = new RegExp(`\\b${term}\\b`, 'gi');
    const matches = [...content.matchAll(regex)];
    
    matches.forEach(match => {
      // Skip if in comments (but flag in variable/function names)
      const beforeMatch = content.substring(0, match.index);
      const afterMatch = content.substring(match.index + match[0].length);
      const lineNumber = beforeMatch.split('\n').length;
      const lines = content.split('\n');
      const contextLine = lines[lineNumber - 1] || '';
      
      // Check if it's in a comment
      const isInComment = contextLine.trim().startsWith('//') || 
                         contextLine.trim().startsWith('*') ||
                         contextLine.includes('/*');
      
      // Still flag if it looks like a variable/function name
      const isInCode = /[a-zA-Z_$][a-zA-Z0-9_$]*/.test(
        content.substring(match.index - 10, match.index + match[0].length + 10)
      );
      
      if (!isInComment || isInCode) {
        violations.push({
          type: 'Forbidden Reference',
          severity: 'CRITICAL',
          lineNumber,
          context: contextLine.trim(),
          violation: match[0],
          category: getForbiddenCategory(term),
          message: `Fictional character reference "${term}" is not professional`,
          suggestion: `Use business-appropriate naming like: ${generateBusinessAlternative(term)}`
        });
      }
    });
  });
}

function getForbiddenCategory(term) {
  if (NAMING_RULES.forbiddenReferences.marvel.includes(term.toLowerCase())) {
    return 'Marvel';
  }
  if (NAMING_RULES.forbiddenReferences.dc.includes(term.toLowerCase())) {
    return 'DC Comics';
  }
  return 'Other Fictional';
}

function generateBusinessAlternative(term) {
  const alternatives = {
    'stark': 'systemManager, adminController, masterConfig',
    'hulk': 'powerProcessor, bulkHandler, massManager',
    'thor': 'validator, enforcer, securityManager', 
    'iron': 'coreService, mainProcessor, primaryHandler',
    'spider': 'webCrawler, linkManager, networkHandler',
    'captain': 'coordinator, manager, supervisor',
    'vision': 'monitor, observer, tracker',
    'ultron': 'automator, scheduler, processor',
    'rocket': 'launcher, initiator, starter',
    'groot': 'treeManager, hierarchyHandler, structureBuilder'
  };
  
  return alternatives[term.toLowerCase()] || 'businessService, dataManager, systemHandler';
}

function checkNamingConventions(content, filePath, violations) {
  // Extract identifiers from code
  const identifierPatterns = {
    variables: /(?:let|const|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g,
    functions: /(?:function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)|([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=\s*(?:\([^)]*\)\s*=>|\([^)]*\)\s*{))/g,
    classes: /class\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g,
    components: /(?:export\s+(?:default\s+)?(?:const|function)\s+([A-Z][a-zA-Z0-9]*)|const\s+([A-Z][a-zA-Z0-9]*)\s*=\s*React\.)/g,
    constants: /const\s+([A-Z][A-Z0-9_]*)\s*=/g,
    hooks: /(?:export\s+)?(?:const|function)\s+(use[a-zA-Z0-9]*)/g
  };
  
  Object.entries(identifierPatterns).forEach(([type, pattern]) => {
    const matches = [...content.matchAll(pattern)];
    const convention = NAMING_RULES.conventions[type];
    
    matches.forEach(match => {
      // Get the actual identifier name (could be in different capture groups)
      const identifier = match[1] || match[2];
      if (!identifier) return;
      
      if (!convention.pattern.test(identifier)) {
        const beforeMatch = content.substring(0, match.index);
        const lineNumber = beforeMatch.split('\n').length;
        const lines = content.split('\n');
        const contextLine = lines[lineNumber - 1] || '';
        
        violations.push({
          type: 'Naming Convention',
          severity: 'HIGH',
          lineNumber,
          context: contextLine.trim(),
          violation: identifier,
          category: type,
          message: convention.description,
          suggestion: `Examples: ${convention.examples.join(', ')}`
        });
      }
    });
  });
}

function checkBusinessTerms(content, violations) {
  const { discouraged } = NAMING_RULES.businessTerms;
  
  discouraged.forEach(term => {
    // Look for the term in variable/function names (not just anywhere)
    const regex = new RegExp(`\\b${term}\\b(?=[a-zA-Z0-9_]*(?:\\s|$|[^a-zA-Z0-9_]))`, 'gi');
    const matches = [...content.matchAll(regex)];
    
    matches.forEach(match => {
      const beforeMatch = content.substring(0, match.index);
      const lineNumber = beforeMatch.split('\n').length;
      const lines = content.split('\n');
      const contextLine = lines[lineNumber - 1] || '';
      
      // Check if it's in a business context (variable names, etc.)
      if (contextLine.includes('const') || 
          contextLine.includes('let') || 
          contextLine.includes('function') ||
          contextLine.includes('interface')) {
        
        violations.push({
          type: 'Business Terminology',
          severity: 'MEDIUM',
          lineNumber,
          context: contextLine.trim(),
          violation: match[0],
          message: `Generic term "${term}" could be more business-specific`,
          suggestion: 'Consider: customer, salon, appointment, staff, service'
        });
      }
    });
  });
}

function validateProfessionalNaming(filePath, content) {
  const violations = [];
  
  // Run all naming checks
  checkForbiddenReferences(content, violations);
  checkNamingConventions(content, filePath, violations);
  checkBusinessTerms(content, violations);
  
  // Sort by severity and line number
  violations.sort((a, b) => {
    const severityOrder = { CRITICAL: 3, HIGH: 2, MEDIUM: 1, LOW: 0 };
    const severityDiff = severityOrder[b.severity] - severityOrder[a.severity];
    if (severityDiff !== 0) return severityDiff;
    return a.lineNumber - b.lineNumber;
  });
  
  return violations;
}

function generateNamingReport(violations, filePath) {
  const critical = violations.filter(v => v.severity === 'CRITICAL');
  const high = violations.filter(v => v.severity === 'HIGH');
  const medium = violations.filter(v => v.severity === 'MEDIUM');
  
  log(`\n${colors.blue}📋 Professional Naming Standards Report${colors.reset}`);
  log(`${colors.blue}File: ${colors.bold}${path.basename(filePath)}${colors.reset}\n`);
  
  if (critical.length > 0) {
    log(`${colors.red}🚨 CRITICAL Violations (${critical.length}):${colors.reset}`);
    critical.forEach((v, i) => {
      log(`   ${i + 1}. ${v.type} (${v.category || 'General'}) - Line ${v.lineNumber}`);
      log(`      ${colors.yellow}${v.context}${colors.reset}`);
      log(`      ${colors.red}Issue: ${v.violation}${colors.reset}`);
      log(`      ${colors.cyan}Fix: ${v.suggestion}${colors.reset}\n`);
    });
  }
  
  if (high.length > 0) {
    log(`${colors.yellow}⚠️  HIGH Priority (${high.length}):${colors.reset}`);
    high.forEach((v, i) => {
      log(`   ${i + 1}. ${v.type} (${v.category || 'General'}) - Line ${v.lineNumber}`);
      log(`      ${colors.red}${v.violation}${colors.reset} - ${v.message}`);
      log(`      ${colors.cyan}Fix: ${v.suggestion}${colors.reset}\n`);
    });
  }
  
  if (medium.length > 0) {
    log(`${colors.blue}📝 MEDIUM Priority (${medium.length}):${colors.reset}`);
    medium.forEach((v, i) => {
      log(`   ${i + 1}. ${v.type} - ${v.message}`);
      log(`      ${colors.cyan}Consider: ${v.suggestion}${colors.reset}\n`);
    });
  }
}

async function main() {
  try {
    log(`${colors.cyan}👔 Professional Naming Standards Validator - SalonXJP${colors.reset}`);
    
    const toolInput = extractToolInput();
    const filePath = toolInput.file_path || toolInput.new_string;
    
    if (!filePath) {
      log('⚠️  No file path detected, skipping naming validation', 'yellow');
      process.exit(0);
    }
    
    // Read file content
    let content;
    if (toolInput.new_string) {
      content = toolInput.new_string;
    } else {
      if (!fs.existsSync(filePath)) {
        log(`⚠️  File does not exist: ${filePath}`, 'yellow');
        process.exit(0);
      }
      content = fs.readFileSync(filePath, 'utf8');
    }
    
    log(`📁 Validating: ${colors.bold}${path.basename(filePath)}${colors.reset}`);
    
    // Perform professional naming validation
    const violations = validateProfessionalNaming(filePath, content);
    
    if (violations.length === 0) {
      log(`${colors.green}✅ Professional naming standards met - excellent work!${colors.reset}`);
      process.exit(0);
    }
    
    // Generate detailed report
    generateNamingReport(violations, filePath);
    
    // Check for blocking violations
    const critical = violations.filter(v => v.severity === 'CRITICAL');
    const blocking = violations.filter(v => v.severity === 'CRITICAL' || v.severity === 'HIGH');
    
    if (critical.length > 0) {
      log(`${colors.red}🚫 BLOCKED: Fix critical naming violations before proceeding${colors.reset}`);
      log(`${colors.yellow}📋 SalonXJP Standard: Zero tolerance for fictional character references${colors.reset}`);
      log(`${colors.blue}👔 Maintain professional business standards at all times${colors.reset}`);
      process.exit(2);
    } else if (blocking.length > 0) {
      log(`${colors.yellow}⚠️  High priority naming issues detected${colors.reset}`);
      log(`${colors.blue}Consider fixing for better code quality${colors.reset}`);
      process.exit(0); // Don't block for HIGH priority in this case
    } else {
      log(`${colors.yellow}💡 Minor naming improvements recommended${colors.reset}`);
      process.exit(0);
    }
    
  } catch (error) {
    log(`❌ Naming validation error: ${error.message}`, 'red');
    process.exit(0); // Fail open on errors
  }
}

if (require.main === module) {
  main().catch(error => {
    log(`💥 Unexpected error: ${error.message}`, 'red');
    process.exit(0);
  });
}

module.exports = { 
  validateProfessionalNaming, 
  checkForbiddenReferences,
  generateBusinessAlternative,
  NAMING_RULES 
};
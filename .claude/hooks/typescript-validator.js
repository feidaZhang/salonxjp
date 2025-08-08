#!/usr/bin/env node

/**
 * SalonXJP TypeScript 'any' Type Validator
 * 
 * This hook prevents TypeScript 'any' types from being written to files.
 * Enforces strict type safety across the SalonXJP codebase.
 * 
 * Exit codes:
 * 0 - Pass (no 'any' types detected)
 * 2 - Block (violations found)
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

// Comprehensive patterns to detect 'any' usage
const ANY_TYPE_PATTERNS = [
  // Direct any usage
  {
    pattern: /:\s*any\s*[;,=\)\]\}]/g,
    description: "Direct 'any' type annotation"
  },
  {
    pattern: /:\s*any\s*$/gm,
    description: "Line-ending 'any' type"
  },
  
  // Generic types with any
  {
    pattern: /<.*\bany\b.*>/g,
    description: "Generic type with 'any'"
  },
  
  // Array types
  {
    pattern: /\bany\[\]/g,
    description: "Array of 'any' type"
  },
  {
    pattern: /Array<\s*any\s*>/g,
    description: "Array<any> type"
  },
  
  // Promise and other utility types
  {
    pattern: /Promise<\s*any\s*>/g,
    description: "Promise<any> type"
  },
  {
    pattern: /Record<[^,>]+,\s*any\s*>/g,
    description: "Record with 'any' value type"
  },
  {
    pattern: /Map<[^,>]+,\s*any\s*>/g,
    description: "Map with 'any' value type"
  },
  {
    pattern: /Set<\s*any\s*>/g,
    description: "Set<any> type"
  },
  
  // Function parameters and return types
  {
    pattern: /\(\s*.*:\s*any\s*.*\)/g,
    description: "Function parameter with 'any' type"
  },
  {
    pattern: /=>\s*any\s*[;,\)\]\}]/g,
    description: "Function return type 'any'"
  },
  
  // Object destructuring
  {
    pattern: /\[\s*\]\s*:\s*any/g,
    description: "Array destructuring with 'any'"
  },
  {
    pattern: /\{\s*.*\}\s*:\s*any/g,
    description: "Object destructuring with 'any'"
  },
  
  // Type assertions (as any)
  {
    pattern: /\bas\s+any\b/g,
    description: "Type assertion 'as any'"
  },
  {
    pattern: /<any>/g,
    description: "Type assertion '<any>'"
  }
];

// Allowed exceptions (with caution)
const ALLOWED_EXCEPTIONS = [
  // Comments are allowed
  /\/\/.*any.*$/gm,
  /\/\*[\s\S]*?\*\//g,
  
  // String literals containing 'any'
  /['"`].*any.*['"`]/g,
  
  // Third-party type definitions (cautious)
  /declare\s+.*any/g
];

function log(message, color = 'reset') {
  console.log(colors[color] + message + colors.reset);
}

function extractToolInput() {
  try {
    // Read stdin for Claude Code tool input
    const stdin = process.stdin;
    let data = '';
    
    if (stdin.isTTY) {
      // If no stdin, use command line args (for testing)
      const filePath = process.argv[2];
      if (filePath) {
        return { file_path: filePath };
      }
      throw new Error('No file path provided');
    }
    
    // Read from stdin (Claude Code hook context)
    const input = fs.readFileSync(0, 'utf8');
    return JSON.parse(input).tool_input || JSON.parse(input);
  } catch (error) {
    // Fallback: try to get file path from environment or args
    const filePath = process.env.CLAUDE_FILE_PATH || process.argv[2];
    if (filePath) {
      return { file_path: filePath };
    }
    throw error;
  }
}

function isTypeScriptFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return ['.ts', '.tsx'].includes(ext);
}

function validateFileContent(filePath, content) {
  const violations = [];
  
  // Remove allowed exceptions from content for analysis
  let cleanContent = content;
  ALLOWED_EXCEPTIONS.forEach(pattern => {
    cleanContent = cleanContent.replace(pattern, '');
  });
  
  // Check for 'any' type patterns
  ANY_TYPE_PATTERNS.forEach(({ pattern, description }) => {
    const matches = [...cleanContent.matchAll(pattern)];
    matches.forEach(match => {
      // Get line number
      const beforeMatch = content.substring(0, match.index);
      const lineNumber = beforeMatch.split('\n').length;
      
      // Get surrounding context
      const lines = content.split('\n');
      const contextLine = lines[lineNumber - 1] || '';
      
      violations.push({
        description,
        lineNumber,
        context: contextLine.trim(),
        match: match[0]
      });
    });
  });
  
  return violations;
}

function generateSuggestions(violations) {
  const suggestions = new Set();
  
  violations.forEach(violation => {
    switch (violation.description) {
      case "Direct 'any' type annotation":
        suggestions.add("Use specific interface or union types instead of 'any'");
        break;
      case "Generic type with 'any'":
        suggestions.add("Define proper generic constraints instead of using 'any'");
        break;
      case "Array of 'any' type":
        suggestions.add("Use typed arrays like string[] or MyInterface[]");
        break;
      case "Promise<any> type":
        suggestions.add("Use Promise<YourType> with proper return type");
        break;
      case "Type assertion 'as any'":
        suggestions.add("Use proper type assertions or type guards instead of 'as any'");
        break;
      default:
        suggestions.add("Consider using union types, interfaces, or generics");
    }
  });
  
  return Array.from(suggestions);
}

async function main() {
  try {
    log(`${colors.cyan}🔍 TypeScript 'any' Type Validator - SalonXJP Quality Gate${colors.reset}`);
    
    const toolInput = extractToolInput();
    const filePath = toolInput.file_path || toolInput.new_string;
    
    if (!filePath) {
      log('⚠️  No file path detected, skipping validation', 'yellow');
      process.exit(0);
    }
    
    // Only validate TypeScript files
    if (!isTypeScriptFile(filePath)) {
      log(`✅ Skipping non-TypeScript file: ${path.basename(filePath)}`, 'green');
      process.exit(0);
    }
    
    // Read file content
    let content;
    if (toolInput.new_string) {
      // Content from tool input (edit operations)
      content = toolInput.new_string;
    } else {
      // Read from file
      if (!fs.existsSync(filePath)) {
        log(`⚠️  File does not exist: ${filePath}`, 'yellow');
        process.exit(0);
      }
      content = fs.readFileSync(filePath, 'utf8');
    }
    
    log(`📁 Validating: ${colors.bold}${path.basename(filePath)}${colors.reset}`);
    
    // Validate content
    const violations = validateFileContent(filePath, content);
    
    if (violations.length === 0) {
      log(`${colors.green}✅ No 'any' types detected - TypeScript validation passed!${colors.reset}`);
      process.exit(0);
    }
    
    // Report violations
    log(`${colors.red}❌ TypeScript 'any' type violations detected!${colors.reset}\n`);
    
    violations.forEach((violation, index) => {
      log(`${colors.red}${index + 1}. ${violation.description}${colors.reset}`);
      log(`   Line ${violation.lineNumber}: ${colors.yellow}${violation.context}${colors.reset}`);
      log(`   Match: ${colors.red}${violation.match}${colors.reset}\n`);
    });
    
    // Provide suggestions
    const suggestions = generateSuggestions(violations);
    log(`${colors.blue}💡 Suggestions:${colors.reset}`);
    suggestions.forEach(suggestion => {
      log(`   • ${suggestion}`, 'cyan');
    });
    
    log(`\n${colors.red}🚫 BLOCKED: Fix TypeScript 'any' types before proceeding${colors.reset}`);
    log(`${colors.yellow}📋 SalonXJP Quality Standard: Zero tolerance for 'any' types${colors.reset}`);
    
    process.exit(2); // Block the operation
    
  } catch (error) {
    log(`❌ Validation error: ${error.message}`, 'red');
    // On error, allow the operation to proceed (fail open)
    process.exit(0);
  }
}

// Handle various input methods
if (require.main === module) {
  main().catch(error => {
    log(`💥 Unexpected error: ${error.message}`, 'red');
    process.exit(0); // Fail open on unexpected errors
  });
}

module.exports = { validateFileContent, isTypeScriptFile, ANY_TYPE_PATTERNS };
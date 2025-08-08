#!/usr/bin/env node

/**
 * SalonXJP TypeScript "any" Type Prevention Hook
 * 
 * This script enforces ZERO tolerance for "any" types in TypeScript files
 * by blocking Claude Code operations that would introduce them.
 * 
 * Enhanced for SalonXJP with Japanese cultural compliance and multi-tenant patterns.
 * 
 * Usage: node prevent-any-types.js --check-content [file_content]
 *        node prevent-any-types.js --check-file [file_path]
 */

const fs = require('fs');
const path = require('path');

// Comprehensive patterns to detect 'any' usage
const ANY_TYPE_PATTERNS = [
  // Direct any usage
  /:\s*any\s*[;,=\)\]\}]/g,           // : any;  : any,  : any=  : any)
  /:\s*any\s*$/gm,                     // : any (end of line)
  /<.*any.*>/g,                        // Generic types: Promise<any>, Array<any>
  /\[\s*\]\s*:\s*any/g,                // Array destructuring: [] : any
  /\{\s*.*\}\s*:\s*any/g,              // Object destructuring: {} : any
  /any\[\]/g,                          // any[]
  /Array<any>/g,                       // Array<any>
  /Promise<any>/g,                     // Promise<any>
  /Record<[^,>]+,\s*any>/g,            // Record<string, any>
  /Map<[^,>]+,\s*any>/g,               // Map<string, any>
  /Set<any>/g,                         // Set<any>
  /\(.*:\s*any.*\)/g,                  // Function parameters: (param: any)
  /function\s+\w+\([^)]*:\s*any/g,     // Function with any parameter
  /=>\s*any/g,                         // Arrow function return type: => any
  /\s+any\s+/g,                        // Standalone 'any' keyword
];

// Patterns that are legitimate uses (exceptions)
const EXCEPTION_PATTERNS = [
  /\/\*[\s\S]*?\*\//g,                 // Block comments
  /\/\/.*$/gm,                         // Line comments
  /['"`].*any.*['"`]/g,                // String literals containing 'any'
  /@ts-ignore.*any/gi,                 // TypeScript ignore comments
  /@ts-expect-error.*any/gi,           // TypeScript expect-error comments
  /declare\s+.*:\s*any/g,              // Ambient declarations
  /\.d\.ts$/,                          // Type definition files (filename check)
];

// SalonXJP-specific type suggestions with Japanese business patterns
const SALONXJP_TYPE_SUGGESTIONS = {
  'database_query': {
    bad: 'const result: any = await supabase.from("clients").select()',
    good: `interface ClientData {
  id: string;
  salon_id: string; // CRITICAL: Multi-tenant isolation
  family_name: string;
  given_name: string;
  phone: string;
  created_at: string;
}
const result: ClientData[] = await supabase.from("clients").select()`
  },
  'api_response': {
    bad: 'const response: any = await fetch("/api/appointments")',
    good: `interface AppointmentApiResponse {
  success: boolean;
  data: {
    appointments: AppointmentData[];
    total: number;
  };
  error?: string;
}
const response: AppointmentApiResponse = await fetch("/api/appointments").then(r => r.json())`
  },
  'component_props': {
    bad: 'const CustomerForm = (props: any) => {',
    good: `interface CustomerFormProps {
  salonId: string; // Required for multi-tenancy
  customer?: {
    familyName: string;
    givenName: string;
    displayName: string; // Pre-formatted with 様
  };
  onSave: (customerData: CustomerData) => Promise<void>;
  onCancel: () => void;
}
const CustomerForm = (props: CustomerFormProps) => {`
  },
  'event_handler': {
    bad: 'const handleSubmit = (event: any) => {',
    good: `const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {`
  },
  'japanese_formatting': {
    bad: 'const formatName = (data: any) => {',
    good: `interface NameData {
  familyName: string;
  givenName: string;
}
const formatName = (data: NameData): string => {
  return \`\${data.familyName} \${data.givenName} 様\`;
}`
  },
  'pos_transaction': {
    bad: 'const processPayment = (transaction: any) => {',
    good: `interface POSTransaction {
  id: string;
  salon_id: string;
  client_id: string;
  services: ServiceItem[];
  total_amount: number; // In yen, tax included
  payment_method: 'cash' | 'card' | 'paypay' | 'linepay';
  created_at: string;
}
const processPayment = (transaction: POSTransaction) => {`
  }
};

/**
 * Detect 'any' types in content with context awareness
 */
function detectAnyTypes(content, filePath = '') {
  // Skip if not a TypeScript file
  if (filePath && !filePath.match(/\.(ts|tsx)$/)) {
    return { hasViolations: false, violations: [] };
  }

  // Remove exception patterns to avoid false positives
  let cleanContent = content;
  EXCEPTION_PATTERNS.forEach(pattern => {
    if (typeof pattern === 'string') {
      // Skip string patterns for content cleaning
      return;
    }
    cleanContent = cleanContent.replace(pattern, '');
  });

  const violations = [];
  const lines = content.split('\n');

  // Check each pattern
  ANY_TYPE_PATTERNS.forEach((pattern, patternIndex) => {
    let match;
    while ((match = pattern.exec(cleanContent)) !== null) {
      // Find line number
      const beforeMatch = content.substring(0, match.index);
      const lineNumber = beforeMatch.split('\n').length;
      const lineContent = lines[lineNumber - 1] || '';
      
      // Skip if it's in a comment (additional safety check)
      if (lineContent.includes('//') && match.index > content.lastIndexOf('//', match.index)) {
        continue;
      }
      
      violations.push({
        line: lineNumber,
        content: lineContent.trim(),
        match: match[0],
        pattern: pattern.source,
        suggestion: getSuggestionForViolation(lineContent)
      });
    }
  });

  // Remove duplicates (same line, different patterns)
  const uniqueViolations = violations.filter((violation, index, self) => 
    index === self.findIndex(v => v.line === violation.line)
  );

  return {
    hasViolations: uniqueViolations.length > 0,
    violations: uniqueViolations
  };
}

/**
 * Get appropriate suggestion based on the violation context
 */
function getSuggestionForViolation(lineContent) {
  const line = lineContent.toLowerCase();
  
  if (line.includes('supabase') || line.includes('database') || line.includes('query')) {
    return SALONXJP_TYPE_SUGGESTIONS.database_query;
  }
  
  if (line.includes('fetch') || line.includes('api') || line.includes('response')) {
    return SALONXJP_TYPE_SUGGESTIONS.api_response;
  }
  
  if (line.includes('props') || line.includes('component')) {
    return SALONXJP_TYPE_SUGGESTIONS.component_props;
  }
  
  if (line.includes('event') || line.includes('handle')) {
    return SALONXJP_TYPE_SUGGESTIONS.event_handler;
  }
  
  if (line.includes('name') || line.includes('japanese') || line.includes('format')) {
    return SALONXJP_TYPE_SUGGESTIONS.japanese_formatting;
  }
  
  if (line.includes('payment') || line.includes('transaction') || line.includes('pos')) {
    return SALONXJP_TYPE_SUGGESTIONS.pos_transaction;
  }
  
  // Default suggestion
  return {
    bad: 'const value: any = ...',
    good: `// Use specific types instead:
interface SpecificType {
  id: string;
  salon_id: string; // CRITICAL: Always include for multi-tenancy
  // ... other properties with proper Japanese business types
}
const value: SpecificType = ...`
  };
}

/**
 * Generate educational blocking message
 */
function generateBlockingMessage(violations, filePath) {
  const fileName = path.basename(filePath || 'file');
  
  let message = `
🚫 OPERATION BLOCKED: TypeScript 'any' Type Detected

SalonXJP maintains ZERO tolerance for 'any' types to ensure:
• Type safety and runtime error prevention
• Multi-tenant data isolation compliance (salon_id required)
• Japanese cultural terminology compliance (お客様, 税込)
• Maximum code quality standards for salon workflows

📍 VIOLATIONS FOUND in ${fileName}:
`;

  violations.forEach(violation => {
    message += `
   Line ${violation.line}: ${violation.content}
   Issue: ${violation.match}`;
  });

  message += `

❌ PROBLEMATIC PATTERN:
${violations[0].suggestion.bad}

✅ CORRECT SALONXJP PATTERN:
${violations[0].suggestion.good}

💡 SALONXJP TYPE SAFETY RULES:
• Always include salon_id for multi-tenant isolation
• Use Japanese business terminology (お客様, not customer)
• Include tax-inclusive pricing (税込) in financial types
• Prefer specific interfaces for salon workflows
• Use React.* types for component props and events
• Include cultural formatting in name/display types

📚 Reference: CLAUDE.md - SalonXJP Type Safety Requirements
🛠️  Fix these violations and try again.

`;

  return message;
}

/**
 * Main execution logic
 */
function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.error('Usage: node prevent-any-types.js --check-content [content] | --check-file [file_path]');
    process.exit(1);
  }

  const mode = args[0];
  let content = '';
  let filePath = '';

  try {
    if (mode === '--check-content') {
      // Content passed as argument or stdin
      if (args[1]) {
        content = args[1];
      } else {
        // Read from stdin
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

    // Detect violations
    const result = detectAnyTypes(content, filePath);
    
    if (result.hasViolations) {
      // Block the operation
      console.error(generateBlockingMessage(result.violations, filePath));
      process.exit(1);
    } else {
      // Allow operation to proceed
      console.log('✅ No "any" type violations detected. Operation approved.');
      process.exit(0);
    }

  } catch (error) {
    console.error('Error checking for any types:', error.message);
    process.exit(1);
  }
}

// Export for testing
module.exports = {
  detectAnyTypes,
  generateBlockingMessage,
  SALONXJP_TYPE_SUGGESTIONS
};

// Run if called directly
if (require.main === module) {
  main();
}
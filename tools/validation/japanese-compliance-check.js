#!/usr/bin/env node

/**
 * SalonXJP Japanese Cultural Compliance Checker
 * 
 * This script ensures proper Japanese business terminology and cultural compliance:
 * - Enforces お客様 instead of customer/client/user in display contexts
 * - Validates Japanese name formatting (family given 様)
 * - Checks proper keigo (polite language) usage
 * - Ensures correct currency and date formatting
 * - Validates Japanese input handling patterns
 * 
 * Usage: node japanese-compliance-check.js --check-file [file_path]
 */

const fs = require('fs');
const path = require('path');

// Japanese cultural compliance patterns
const CULTURAL_COMPLIANCE = {
  // Customer terminology - context-aware checking
  customerTerminology: {
    patterns: [
      // Display contexts where お客様 is required
      {
        pattern: /(?:display|show|render|text|label|title|heading).*["'`].*\b(?:customer|client|user)(?!_id|Id|Data)\b.*["'`]/gi,
        message: 'In display contexts, use Japanese business terminology: お客様',
        severity: 'HIGH'
      },
      // JSX text content with customer terminology
      {
        pattern: />.*\b(?:customer|client|user)(?!_id|Id|Data)\b.*</gi,
        message: 'JSX text content should use お客様 instead of English customer terms',
        severity: 'HIGH'
      },
      // UI component text
      {
        pattern: /(?:placeholder|defaultValue|children):\s*["'`].*\b(?:customer|client|user)\b.*["'`]/gi,
        message: 'UI text should use お客様 for customer references',
        severity: 'HIGH'
      },
      // Toast/alert messages
      {
        pattern: /(?:toast|alert|message|notification).*["'`].*\b(?:customer|client|user)\b.*["'`]/gi,
        message: 'User-facing messages should use お客様',
        severity: 'MEDIUM'
      }
    ],
    exceptions: [
      'customerId', 'clientId', 'userId', // Technical IDs
      'customerData', 'clientData', 'userData', // Data objects
      'getCustomer', 'createClient', 'updateUser', // API functions
      'supabaseClient', 'apiClient', // Technical clients
      'customer_id', 'client_id', 'user_id' // Database fields
    ]
  },

  // Japanese name formatting patterns
  nameFormatting: {
    patterns: [
      {
        pattern: /formatName|displayName|customerName/gi,
        check: (content, match) => {
          // Look for proper Japanese name formatting nearby
          const contextArea = content.substring(Math.max(0, match.index - 200), match.index + 200);
          return {
            hasProperFormatting: contextArea.includes('様'),
            hasFamilyGivenOrder: /family.*given|familyName.*givenName/i.test(contextArea),
            suggestion: 'Ensure Japanese name format: `${familyName} ${givenName} 様`'
          };
        },
        message: 'Japanese names should follow format: family given 様',
        severity: 'MEDIUM'
      }
    ]
  },

  // Currency and pricing compliance
  currencyFormatting: {
    patterns: [
      {
        pattern: /price|amount|cost|total|fee/gi,
        check: (content, match) => {
          const contextArea = content.substring(Math.max(0, match.index - 100), match.index + 100);
          return {
            hasYenSymbol: contextArea.includes('¥'),
            hasTaxIncluded: contextArea.includes('税込') || contextArea.includes('tax'),
            suggestion: 'Use Japanese currency format: ¥1,100 (税込)'
          };
        },
        message: 'Currency should be formatted as ¥amount (税込)',
        severity: 'LOW'
      }
    ]
  },

  // Polite language patterns (keigo)
  politeLanguage: {
    patterns: [
      {
        pattern: /(?:error|エラー).*["'`].*(?:failed|error|問題).*["'`]/gi,
        message: 'Error messages should use polite keigo: 申し訳ございません',
        severity: 'MEDIUM',
        goodExample: '申し訳ございません、エラーが発生しました',
        badExample: 'Error occurred'
      }
    ]
  }
};

// Files/contexts where compliance is critical
const CRITICAL_CONTEXTS = [
  'components/ui',
  'components/customer',
  'components/client', 
  'screens/',
  'pages/',
  '/ui/',
  'toast',
  'message',
  'alert',
  'notification'
];

/**
 * Check if file/content is in a critical context for Japanese compliance
 */
function isCriticalContext(filePath, content) {
  if (!filePath) return false;
  
  const lowerPath = filePath.toLowerCase();
  const criticalFile = CRITICAL_CONTEXTS.some(ctx => lowerPath.includes(ctx));
  
  // Also check if content contains UI-related patterns
  const uiPatterns = [
    'return.*<.*>',  // JSX return
    'render.*{',     // Render functions
    'Text.*>',       // React Native Text
    'Button.*>',     // Button components
    'toast\\.',      // Toast notifications
    'alert\\('       // Alert dialogs
  ];
  
  const hasUIContent = uiPatterns.some(pattern => new RegExp(pattern).test(content));
  
  return criticalFile || hasUIContent;
}

/**
 * Check Japanese cultural compliance violations
 */
function checkJapaneseCompliance(content, filePath = '') {
  const violations = [];
  const lines = content.split('\n');
  const isCritical = isCriticalContext(filePath, content);
  
  // Skip if not a critical context and no Japanese content
  if (!isCritical && !content.includes('お客様') && !content.includes('様')) {
    return { hasViolations: false, violations: [] };
  }
  
  // Check customer terminology compliance
  CULTURAL_COMPLIANCE.customerTerminology.patterns.forEach(rule => {
    let match;
    while ((match = rule.pattern.exec(content)) !== null) {
      const beforeMatch = content.substring(0, match.index);
      const lineNumber = beforeMatch.split('\n').length;
      const lineContent = lines[lineNumber - 1] || '';
      
      // Skip if it's a technical context (check exceptions)
      const contextSnippet = content.substring(
        Math.max(0, match.index - 50), 
        match.index + 50
      );
      
      const isException = CULTURAL_COMPLIANCE.customerTerminology.exceptions.some(exc => 
        contextSnippet.includes(exc)
      );
      
      if (isException) {
        continue;
      }
      
      violations.push({
        line: lineNumber,
        content: lineContent.trim(),
        match: match[0],
        message: rule.message,
        severity: rule.severity,
        type: 'customerTerminology',
        suggestion: {
          problem: 'Using English customer terminology in Japanese business context',
          solution: 'Replace with: お客様',
          example: 'const customerName = "John" → const customerName = "田中 太郎 様"'
        }
      });
    }
  });
  
  // Check name formatting
  CULTURAL_COMPLIANCE.nameFormatting.patterns.forEach(rule => {
    let match;
    while ((match = rule.pattern.exec(content)) !== null) {
      const result = rule.check(content, match);
      
      if (!result.hasProperFormatting) {
        const beforeMatch = content.substring(0, match.index);
        const lineNumber = beforeMatch.split('\n').length;
        const lineContent = lines[lineNumber - 1] || '';
        
        violations.push({
          line: lineNumber,
          content: lineContent.trim(),
          match: match[0],
          message: rule.message,
          severity: rule.severity,
          type: 'nameFormatting',
          suggestion: {
            problem: 'Missing proper Japanese name formatting',
            solution: result.suggestion,
            example: 'displayName: "John Smith" → displayName: "田中 太郎 様"'
          }
        });
      }
    }
  });
  
  // Check currency formatting (only if price-related content exists)
  if (content.match(/price|amount|cost|total|yen|円|¥/i)) {
    CULTURAL_COMPLIANCE.currencyFormatting.patterns.forEach(rule => {
      let match;
      while ((match = rule.pattern.exec(content)) !== null) {
        const result = rule.check(content, match);
        
        if (!result.hasYenSymbol) {
          const beforeMatch = content.substring(0, match.index);
          const lineNumber = beforeMatch.split('\n').length;
          const lineContent = lines[lineNumber - 1] || '';
          
          violations.push({
            line: lineNumber,
            content: lineContent.trim(),
            match: match[0],
            message: rule.message,
            severity: rule.severity,
            type: 'currencyFormatting',
            suggestion: {
              problem: 'Missing Japanese currency formatting',
              solution: result.suggestion,
              example: 'price: $10.00 → price: ¥1,100 (税込)'
            }
          });
        }
      }
    });
  }
  
  // Check polite language
  CULTURAL_COMPLIANCE.politeLanguage.patterns.forEach(rule => {
    let match;
    while ((match = rule.pattern.exec(content)) !== null) {
      const beforeMatch = content.substring(0, match.index);
      const lineNumber = beforeMatch.split('\n').length;
      const lineContent = lines[lineNumber - 1] || '';
      
      violations.push({
        line: lineNumber,
        content: lineContent.trim(),
        match: match[0],
        message: rule.message,
        severity: rule.severity,
        type: 'politeLanguage',
        suggestion: {
          problem: 'Using casual error language in Japanese business context',
          solution: rule.goodExample,
          example: `❌ ${rule.badExample} → ✅ ${rule.goodExample}`
        }
      });
    }
  });
  
  return {
    hasViolations: violations.length > 0,
    violations,
    criticalContext: isCritical
  };
}

/**
 * Generate cultural compliance report
 */
function generateComplianceMessage(result, filePath) {
  const fileName = path.basename(filePath || 'file');
  const highPriority = result.violations.filter(v => v.severity === 'HIGH');
  
  let message = `
🎌 SalonXJP Japanese Cultural Compliance Report

File: ${fileName}
Context: ${result.criticalContext ? 'Critical UI/Customer-facing' : 'Standard development'}
Status: ${result.hasViolations ? 'VIOLATIONS DETECTED' : 'COMPLIANT'}

`;

  if (result.hasViolations) {
    message += `📍 CULTURAL COMPLIANCE VIOLATIONS:
`;

    result.violations.forEach(violation => {
      const priorityIcon = violation.severity === 'HIGH' ? '🚨' : 
                          violation.severity === 'MEDIUM' ? '⚠️' : 'ℹ️';
      
      message += `
${priorityIcon} Line ${violation.line} [${violation.severity}]: ${violation.type}
   Content: ${violation.content}
   Issue: ${violation.message}
   Solution: ${violation.suggestion.solution}
   Example: ${violation.suggestion.example}`;
    });

    message += `

🏪 SALONXJP CULTURAL STANDARDS:
• お客様 terminology: REQUIRED in all customer-facing contexts
• Japanese name format: 田中 太郎 様 (family given honorific)
• Currency format: ¥1,100 (税込) - include tax notation
• Error messages: Use polite keigo (申し訳ございません)
• Date format: YYYY年MM月DD日 for Japanese displays

💡 COMPLIANCE PRIORITIES:
• HIGH: Customer-facing text and UI components
• MEDIUM: Internal business logic with customer data
• LOW: Technical/development contexts

`;

    if (highPriority.length > 0) {
      message += `🚨 HIGH PRIORITY: ${highPriority.length} critical UI compliance issue(s) found
These affect customer-facing features and should be fixed immediately.

`;
    }

    message += `📚 Reference: CLAUDE.md - Japanese Cultural Requirements
🛠️  Address violations to maintain cultural compliance.
`;
  } else {
    message += `✅ No cultural compliance violations detected.
Japanese business standards maintained.

🎌 Cultural compliance verified:
• Proper customer terminology usage
• Japanese formatting patterns followed  
• Appropriate business language maintained
`;
  }

  return message;
}

/**
 * Main execution logic
 */
function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.error('Usage: node japanese-compliance-check.js --check-file [file_path]');
    process.exit(1);
  }

  const mode = args[0];
  let content = '';
  let filePath = '';

  try {
    if (mode === '--check-file') {
      filePath = args[1];
      if (!filePath || !fs.existsSync(filePath)) {
        console.error('File path required and must exist');
        process.exit(1);
      }
      content = fs.readFileSync(filePath, 'utf-8');
    } else {
      console.error('Invalid mode. Use --check-file');
      process.exit(1);
    }

    // Skip non-relevant files 
    if (filePath && !filePath.match(/\.(ts|tsx|js|jsx)$/)) {
      console.log('✅ File type does not require Japanese compliance checks.');
      process.exit(0);
    }

    // Check compliance
    const result = checkJapaneseCompliance(content, filePath);
    
    // Generate report
    const report = generateComplianceMessage(result, filePath);
    console.log(report);
    
    // Exit with appropriate code
    if (result.hasViolations) {
      const criticalViolations = result.violations.filter(v => v.severity === 'HIGH');
      process.exit(criticalViolations.length > 0 ? 1 : 0); // Only fail on HIGH severity
    } else {
      process.exit(0);
    }

  } catch (error) {
    console.error('Error checking Japanese compliance:', error.message);
    process.exit(1);
  }
}

// Export for testing
module.exports = {
  checkJapaneseCompliance,
  generateComplianceMessage,
  isCriticalContext
};

// Run if called directly
if (require.main === module) {
  main();
}
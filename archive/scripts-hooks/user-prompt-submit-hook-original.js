#!/usr/bin/env node

/**
 * SalonXJP UserPromptSubmit Hook - Prompt Validation & Enhancement
 * 
 * This script runs before Claude processes user prompts to:
 * 1. Block unprofessional requests (Marvel references, etc.)
 * 2. Auto-inject Japanese business context
 * 3. Enhance prompts with SalonXJP-specific guidance
 * 4. Validate salon business domain terminology
 * 5. Add architectural reminders for database operations
 */

const fs = require('fs');

// Colors for console output
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m'
};

// Forbidden patterns that should block the prompt
const FORBIDDEN_PATTERNS = {
  marvelReferences: {
    patterns: [
      /\b(?:stark|ironman|iron[-_]?man|hulk|banner|thor|widow|hawk|captain|cap|fury|rocket|groot|vision|ultron)\b/gi,
      /\b(?:antman|ant[-_]?man|falcon|winter[-_]?soldier|scarlet[-_]?witch|quicksilver|drax|gamora|nebula)\b/gi,
      /\b(?:marvel|avengers|shield|hydra|wakanda|asgard|infinity|thanos|spiderman|spider[-_]?man)\b/gi
    ],
    severity: 'CRITICAL',
    message: 'BLOCKED: Marvel/fictional character references are forbidden in SalonXJP development',
    suggestion: 'Use professional business terminology instead (e.g., "performanceOptimizer" not "hulkOptimizer")'
  },
  
  unprofessionalNaming: {
    patterns: [
      /create.*(?:stark|hulk|spider|thor|widow|banner|rocket)/gi,
      /implement.*(?:marvel|superhero|avenger)/gi,
      /build.*(?:ironman|spiderman|batman|superman)/gi
    ],
    severity: 'CRITICAL', 
    message: 'BLOCKED: Request for unprofessional naming patterns',
    suggestion: 'Request professional business naming (e.g., "create performance optimizer" not "create hulk optimizer")'
  }
};

// Context injection patterns for enhancement
const CONTEXT_INJECTORS = {
  customerRelated: {
    patterns: [
      /\b(?:customer|client|user)(?!\w)/gi,
      /\b(?:profile|information|data|management|form)\b.*\b(?:customer|client|user)\b/gi,
      /\b(?:display|show|render).*\b(?:customer|client|user)\b/gi
    ],
    contextToInject: `

🎌 JAPANESE CULTURAL COMPLIANCE REMINDER:
For customer-related features, remember:
• Use お客様 (not customer/client/user) in ALL user-facing text
• Name format: 田中 太郎 様 (family given honorific)
• Formal business language throughout UI components
• Currency format: ¥1,100 (税込) for pricing

Example:
❌ "Customer Profile" 
✅ "お客様情報"

❌ const customerName = "John Smith"
✅ const customerName = "田中 太郎 様"
`
  },
  
  databaseRelated: {
    patterns: [
      /\b(?:database|db|query|table|schema|supabase)\b/gi,
      /\b(?:select|insert|update|delete|create table)\b/gi,
      /\b(?:migration|rls|policy|row level security)\b/gi
    ],
    contextToInject: `

🏢 MULTI-TENANT ARCHITECTURE REMINDER:
For database operations, ensure:
• ALL tables include salon_id column
• RLS policies automatically filter by salon_id
• NO manual WHERE salon_id clauses needed in application code
• Business logic uses salonId (camelCase)

Required Type Pattern:
interface [Entity]Data {
  id: string;
  salon_id: string; // CRITICAL: Always required
  // ... other fields
}

Supabase Query (RLS handles filtering):
const { data } = await supabase
  .from('clients')
  .select('*')
  // RLS automatically filters to user's salon
`
  },
  
  testingRelated: {
    patterns: [
      /\b(?:test|testing|spec|scenario|e2e|unit test)\b/gi,
      /\b(?:cypress|playwright|jest|testing library)\b/gi,
      /\b(?:bsm|behavioral specification)\b/gi
    ],
    contextToInject: `

🧪 BSM TEST SCENARIOS REFERENCE:
SalonXJP uses 156 comprehensive test scenarios:
• AUTH-001 to AUTH-004: Authentication flows
• APPT-001 to APPT-006: Appointment management  
• CLIENT-001 to CLIENT-006: Customer management
• POS-001 to POS-006: Point of sale transactions
• SYNC-001 to SYNC-004: Real-time synchronization
• EDGE-001 to EDGE-006: Edge cases and limits

Testing Priorities:
1. Japanese cultural compliance (お客様 terminology)
2. Multi-tenant data isolation (salon_id)
3. Real-world salon workflows
4. Performance targets (tablet <3s, admin <2s)
`
  },

  uiComponentRelated: {
    patterns: [
      /\b(?:component|ui|interface|form|button|input)\b/gi,
      /\b(?:react|next\.?js|tablet|mobile|web)\b/gi,
      /\b(?:responsive|layout|design|styling)\b/gi
    ],
    contextToInject: `

📱 UI COMPONENT STANDARDS:
For SalonXJP UI development:

React Native (Tablet):
• Target: 60fps animations, touch-optimized
• Platform: React Native Elements + custom styling
• Performance: <100ms navigation, smooth scrolling

Next.js (Admin):
• Target: Responsive design, Lighthouse >90
• Platform: Shadcn UI + Tailwind CSS
• Performance: <2s page loads, optimal SEO

Cultural Compliance in UI:
• All customer references: お客様
• Japanese date format: YYYY年MM月DD日
• Currency display: ¥1,100 (税込)
• Error messages: 申し訳ございません
`
  }
};

// Agent-specific context injection
const AGENT_CONTEXT_INJECTORS = {
  agentRequests: {
    patterns: [
      /\/agent\s+[\w-]+/gi,
      /\b(?:mobile|tablet|frontend|backend|security|testing|architecture)\b.*\b(?:specialist|developer|agent)\b/gi
    ],
    contextToInject: `

🤖 SPECIALIZED AGENT REMINDERS:
When using SalonXJP agents, remember:

mobile-app-developer:
• Focus on iPad optimization and React Native performance
• Ensure 60fps animations and touch responsiveness
• Test on real hardware, not just simulators

frontend-development-specialist:
• Maintain Japanese cultural compliance in all UI
• Use Shadcn UI + Tailwind for admin portal
• Ensure responsive design for various screen sizes

backend-infrastructure-specialist:
• Implement perfect multi-tenant isolation via RLS
• Optimize queries for <100ms performance
• Follow Supabase-first architecture patterns

security-analysis-specialist:
• Validate salon_id isolation in all operations
• Ensure no cross-tenant data leakage
• Review authentication and authorization flows
`
  }
};

/**
 * Process the user prompt and return validation/enhancement results
 */
function processPrompt(prompt) {
  const results = {
    shouldBlock: false,
    blockReason: '',
    enhancedContext: '',
    violations: [],
    enhancements: []
  };

  // Check for forbidden patterns
  Object.entries(FORBIDDEN_PATTERNS).forEach(([ruleName, rule]) => {
    rule.patterns.forEach(pattern => {
      if (pattern.test(prompt)) {
        results.shouldBlock = true;
        results.blockReason = rule.message;
        results.violations.push({
          type: ruleName,
          severity: rule.severity,
          message: rule.message,
          suggestion: rule.suggestion
        });
      }
    });
  });

  // If blocked, return early
  if (results.shouldBlock) {
    return results;
  }

  // Inject context enhancements
  Object.entries(CONTEXT_INJECTORS).forEach(([contextType, injector]) => {
    injector.patterns.forEach(pattern => {
      if (pattern.test(prompt)) {
        results.enhancedContext += injector.contextToInject;
        results.enhancements.push({
          type: contextType,
          description: `Injected ${contextType} guidance`
        });
      }
    });
  });

  // Inject agent-specific context
  Object.entries(AGENT_CONTEXT_INJECTORS).forEach(([contextType, injector]) => {
    injector.patterns.forEach(pattern => {
      if (pattern.test(prompt)) {
        results.enhancedContext += injector.contextToInject;
        results.enhancements.push({
          type: contextType,
          description: `Injected agent guidance`
        });
      }
    });
  });

  return results;
}

/**
 * Generate blocking message for forbidden prompts
 */
function generateBlockingMessage(results) {
  let message = `${colors.red}🚫 PROMPT BLOCKED: Professional Standards Violation${colors.reset}\n\n`;
  
  message += `${colors.yellow}SalonXJP maintains strict professional standards:${colors.reset}\n`;
  message += `• Zero tolerance for fictional character references\n`;
  message += `• Professional business terminology only\n`;
  message += `• Japanese cultural compliance required\n`;
  message += `• Multi-tenant architecture patterns\n\n`;

  results.violations.forEach(violation => {
    message += `${colors.red}🚨 ${violation.severity}: ${violation.message}${colors.reset}\n`;
    message += `💡 ${violation.suggestion}\n\n`;
  });

  message += `${colors.cyan}✅ PROFESSIONAL ALTERNATIVES:${colors.reset}\n`;
  message += `• "performance optimizer" not "hulk optimizer"\n`;
  message += `• "real-time sync" not "spider sync"\n`;
  message += `• "deployment manager" not "thor deploy"\n`;
  message += `• "security specialist" not "black widow"\n\n`;

  message += `${colors.blue}📚 Reference: CLAUDE.md - Professional Standards${colors.reset}\n`;
  message += `🛠️  Rephrase your request using professional terminology.\n`;

  return message;
}

/**
 * Main execution logic
 */
function main() {
  try {
    // Read the prompt from stdin (Claude Code hook system provides this)
    let inputData = '';
    
    if (process.stdin.isTTY) {
      // For testing purposes
      inputData = process.argv[2] || '';
    } else {
      // Production: read from stdin
      const fs = require('fs');
      inputData = fs.readFileSync(0, 'utf-8');
    }

    // Parse JSON input from Claude Code hook system
    let prompt = '';
    try {
      const hookData = JSON.parse(inputData);
      prompt = hookData.prompt || hookData.userPrompt || '';
    } catch (e) {
      // Fallback: treat input as plain text prompt
      prompt = inputData.trim();
    }

    if (!prompt) {
      console.log('No prompt provided for validation');
      process.exit(0);
    }

    console.error(`${colors.cyan}🔍 SalonXJP Prompt Validation: Processing user input${colors.reset}`);

    // Process the prompt
    const results = processPrompt(prompt);

    if (results.shouldBlock) {
      // Block the prompt
      console.error(generateBlockingMessage(results));
      process.exit(1);
    }

    // Allow the prompt with enhancements
    if (results.enhancements.length > 0) {
      console.error(`${colors.green}✅ Prompt Enhanced: Added ${results.enhancements.length} context injection(s)${colors.reset}`);
      results.enhancements.forEach(enhancement => {
        console.error(`   • ${enhancement.description}`);
      });
    }

    // Output enhanced context for Claude Code to inject
    if (results.enhancedContext) {
      console.log(results.enhancedContext);
    }

    process.exit(0);

  } catch (error) {
    console.error(`${colors.red}Error in UserPromptSubmit hook: ${error.message}${colors.reset}`);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  processPrompt,
  generateBlockingMessage,
  FORBIDDEN_PATTERNS,
  CONTEXT_INJECTORS
};
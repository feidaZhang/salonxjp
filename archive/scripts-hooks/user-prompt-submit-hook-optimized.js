#!/usr/bin/env node

/**
 * SalonXJP UserPromptSubmit Hook - OPTIMIZED VERSION
 * 
 * Simplified for <100ms execution time following Gemini's recommendations:
 * 1. Only critical blocking patterns (professional standards)
 * 2. Minimal context injection 
 * 3. Fast execution prioritized over extensive validation
 */

const fs = require('fs');

// Simple, fast forbidden pattern detection
const FORBIDDEN_TERMS = [
  'stark', 'hulk', 'thor', 'banner', 'widow', 'marvel', 'avenger',
  'spiderman', 'spider-man', 'ironman', 'iron-man', 'ultron'
];

// Fast case-insensitive check
function hasForbiddenTerms(text) {
  const lowerText = text.toLowerCase();
  return FORBIDDEN_TERMS.some(term => lowerText.includes(term));
}

// Minimal context injection for critical patterns only
function getContextInjection(prompt) {
  const lower = prompt.toLowerCase();
  
  // Japanese customer context (most critical)
  if (lower.includes('customer') || lower.includes('client') || lower.includes('user')) {
    return '\n🎌 REMINDER: Use お客様 (not customer/client/user) in Japanese business context\n';
  }
  
  // Multi-tenant context (security critical)
  if (lower.includes('database') || lower.includes('query') || lower.includes('supabase')) {
    return '\n🏢 REMINDER: Ensure RLS policies handle salon_id isolation automatically\n';
  }
  
  return ''; // No context injection for other cases
}

// Main execution (optimized for speed)
function main() {
  try {
    // Fast input handling - prioritize command line args for testing
    let prompt = process.argv[2] || '';
    
    // Only read from stdin if no command line argument and stdin is available
    if (!prompt && !process.stdin.isTTY) {
      try {
        const input = fs.readFileSync(0, 'utf-8');
        if (input.trim()) {
          try {
            const hookData = JSON.parse(input);
            prompt = hookData.prompt || hookData.userPrompt || '';
          } catch (e) {
            prompt = input.trim();
          }
        }
      } catch (e) {
        // Gracefully handle stdin issues - don't block development
        if (e.code === 'EAGAIN') {
          console.error('\x1b[33m⚠️ Prompt validation skipped (stdin unavailable)\x1b[0m');
          process.exit(0);
        }
        throw e;
      }
    }

    if (!prompt) {
      process.exit(0);
    }

    // Fast forbidden pattern check
    if (hasForbiddenTerms(prompt)) {
      console.error('\x1b[31m🚫 BLOCKED: Professional standards violation\x1b[0m');
      console.error('SalonXJP requires professional business terminology only.');
      console.error('💡 Use business terms like "optimizer" instead of "hulk"');
      process.exit(1);
    }

    // Fast context injection
    const context = getContextInjection(prompt);
    if (context) {
      console.log(context);
    }

    process.exit(0);

  } catch (error) {
    // Fail gracefully - don't block development
    console.error(`\x1b[33m⚠️ Prompt validation error: ${error.message}\x1b[0m`);
    process.exit(0);
  }
}

if (require.main === module) {
  main();
}

module.exports = { hasForbiddenTerms, getContextInjection };
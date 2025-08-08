#!/usr/bin/env node

/**
 * Fix Critical Build Errors
 *
 * Resolves parsing errors that are blocking production build
 */

const fs = require("fs");
const path = require("path");

// Fix patterns for critical build blockers
const criticalFixes = [
  {
    // Fix malformed 'use client' directives
    pattern: /'use client''/g,
    replacement: "'use client'",
  },
  {
    // Fix double quotes at end of imports
    pattern: / from 'react''/g,
    replacement: " from 'react'",
  },
  {
    // Fix malformed imports with underscores and double quotes
    pattern: /import \{ ([A-Za-z]+) as _\1,/g,
    replacement: "import { $1,",
  },
  {
    // Fix double quotes in component imports
    pattern: /} from '@\/components\/ui\/([a-z]+)''/g,
    replacement: "} from '@/components/ui/$1'",
  },
  {
    // Fix recharts import
    pattern: /} from 'recharts''/g,
    replacement: "} from 'recharts'",
  },
  {
    // Fix lucide-react import
    pattern: /} from 'lucide-react''/g,
    replacement: "} from 'lucide-react'",
  },
  {
    // Fix utils import
    pattern: /} from '@\/lib\/utils''/g,
    replacement: "} from '@/lib/utils'",
  },
  {
    // Fix trend type strings
    pattern: /'increasing' \| 'decreasing' \| 'stable''/g,
    replacement: "'increasing' | 'decreasing' | 'stable'",
  },
  {
    // Fix category type strings
    pattern: /'scheduling' \| 'inventory' \| 'staff' \| 'sales''/g,
    replacement: "'scheduling' | 'inventory' | 'staff' | 'sales'",
  },
  {
    // Remove unnecessary underscores from aliased imports
    pattern: /as _([A-Za-z]+)/g,
    replacement: "",
  },
  {
    // Fix unterminated strings in test files
    pattern: /it\('([^']*)''\s*$/gm,
    replacement: "it('$1', () => {",
  },
  {
    // Fix malformed describe blocks
    pattern: /describe\('([^']*)''\s*$/gm,
    replacement: "describe('$1', () => {",
  },
  {
    // Fix expect statements with unterminated strings
    pattern: /expect\([^)]+\)\.toBe\('([^']*)''\s*$/gm,
    replacement: "expect($1).toBe('$2')",
  },
  {
    // Fix arrow function syntax errors
    pattern: /([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*>\s*{/g,
    replacement: "($1) => {",
  },
  {
    // Fix JSX className with malformed strings
    pattern: /className\s*=\s*"([^"]*)""/g,
    replacement: 'className="$1"',
  },
  {
    // Fix onClick handlers with syntax errors
    pattern: /onClick\)\s*=>\s*([a-zA-Z_][a-zA-Z0-9_]*)\(/g,
    replacement: "onClick={() => $1(",
  },
  {
    // Fix malformed type annotations
    pattern: /: unknown;/g,
    replacement: ": unknown",
  },
  {
    // Fix malformed optional parameters
    pattern: /\?\s*undefined\s*:/g,
    replacement: "?:",
  },
];

// Critical files to fix
const criticalFiles = [
  "src/app/analytics/insights/page.tsx",
  "src/app/analytics/financial/page.tsx",
  "src/__tests__/auth/authentication.test.ts",
  "src/__tests__/bsm/BSM_COMPREHENSIVE_VALIDATION_FRAMEWORK.test.tsx",
  "src/__tests__/bsm/appointment-management-comprehensive.test.tsx",
  "src/__tests__/bsm/authentication-comprehensive.test.tsx",
  "src/__tests__/bsm/client-management-comprehensive.test.tsx",
  "src/__tests__/bsm/inventory-management-comprehensive.test.tsx",
  "src/__tests__/bsm/simple-bsm.test.tsx",
  "src/__tests__/bsm/staff-management-bsm.test.tsx",
  "src/__tests__/bsm/integration-testing.test.tsx",
  "src/__tests__/bsm/complete-coverage/appointment-advanced-scenarios.test.tsx",
  "src/__tests__/bsm/complete-coverage/auth-advanced-scenarios.test.tsx",
  "src/__tests__/bsm/complete-coverage/client-advanced-scenarios.test.tsx",
  "src/__tests__/bsm/complete-coverage/bsm-coverage-report.ts",
];

let totalFixes = 0;
const results = [];

console.log("🔧 Fixing critical build errors...\n");

criticalFiles.forEach((relativeFile) => {
  const filePath = path.join(__dirname, relativeFile);

  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  File not found: ${relativeFile}`);
    return;
  }

  let content = fs.readFileSync(filePath, "utf8");
  let fixCount = 0;
  const originalContent = content;

  // Apply all fix patterns
  criticalFixes.forEach((fix) => {
    const matches = content.match(fix.pattern);
    if (matches) {
      content = content.replace(fix.pattern, fix.replacement);
      fixCount += matches.length;
    }
  });

  // Additional specific fixes for common patterns

  // Fix malformed filter expressions
  content = content.replace(
    /\.filter\(([a-z]+)\s*=\s*>\s*\1\./g,
    ".filter($1 => $1.",
  );

  // Fix malformed map expressions
  content = content.replace(/\.map\(([a-z]+)\s*=\s*>\s*\(/g, ".map($1 => (");

  // Fix unterminated template literals
  content = content.replace(/`([^`]*)`'/g, "`$1`");

  // Fix malformed JSX
  content = content.replace(
    /<([A-Z][a-zA-Z]*)\s+([^>]*)\)\s*=>\s*\(/g,
    "<$1 $2",
  );

  // Fix test file specific issues
  if (relativeFile.includes(".test.")) {
    // Fix malformed test descriptions
    content = content.replace(
      /it\s*\(\s*'([^']+)'\s*,\s*\(\s*\)\s*=>\s*{'/g,
      "it('$1', () => {",
    );
    content = content.replace(
      /describe\s*\(\s*'([^']+)'\s*,\s*\(\s*\)\s*=>\s*{'/g,
      "describe('$1', () => {",
    );

    // Fix malformed expect statements
    content = content.replace(
      /expect\(([^)]+)\)\.toBe\s*\(''/g,
      "expect($1).toBe('",
    );
    content = content.replace(
      /expect\(([^)]+)\)\.toEqual\s*\(''/g,
      "expect($1).toEqual('",
    );
  }

  if (content !== originalContent) {
    // Write the fixed content
    fs.writeFileSync(filePath, content);
    totalFixes += fixCount;
    results.push({
      file: relativeFile,
      fixes: fixCount,
    });
    console.log(`✅ ${relativeFile}: ${fixCount} fixes applied`);
  } else {
    console.log(`ℹ️  ${relativeFile}: No fixes needed`);
  }
});

// Summary
console.log("\n===========================================");
console.log("Critical Build Error Fixes Summary");
console.log("===========================================");
console.log(`Total fixes applied: ${totalFixes}`);
console.log("\nFiles fixed:");
results.forEach((result) => {
  console.log(`  - ${result.file}: ${result.fixes} fixes`);
});

console.log("\n✅ Critical build error fixes complete!");
console.log('Next step: Run "pnpm run build" to test production build');

// Test if build works now
const { execSync } = require("child_process");
console.log("\n🔍 Testing build...");
try {
  execSync("pnpm run build", { stdio: "ignore" });
  console.log("✅ Build successful!");
} catch (error) {
  console.log("⚠️  Build still has errors. Manual review may be needed.");
  console.log('Run "pnpm run build" to see specific errors.');
}

#!/usr/bin/env node

/**
 * Fix Final Critical Parsing Errors
 * Targets specific known issues preventing production build
 */

const fs = require("fs");
const path = require("path");

// Track fixes for reporting
let totalFixed = 0;
const fixedFiles = [];

// Critical patterns to fix
const patterns = [
  // Double single quotes in 'use client''
  {
    pattern: /'use client''/g,
    replacement: "'use client'",
    description: "Fixed double quotes in 'use client' directive",
  },
  // BarChart3 3 (number after identifier)
  {
    pattern: /BarChart3\s+3/g,
    replacement: "BarChart3",
    description: "Fixed BarChart3 identifier with trailing number",
  },
  // Double quotes at end of lines
  {
    pattern: /''\s*$/gm,
    replacement: "'",
    description: "Fixed double quotes at end of lines",
  },
  // 'poor'' (double quotes in strings)
  {
    pattern:
      /'(excellent|good|average|poor|critical|warning|high|medium|low)''/g,
    replacement: "'$1'",
    description: "Fixed double quotes in status strings",
  },
];

// Files to specifically target
const targetFiles = [
  "src/app/(dashboard)/staff/[id]/page.tsx",
  "src/app/(dashboard)/staff/page.tsx",
  "src/app/analytics/financial/page.tsx",
  "src/app/analytics/insights/page.tsx",
  "src/app/settings/page.tsx",
  "src/app/inventory/page.tsx",
];

function fixFile(filePath) {
  try {
    const fullPath = path.join(process.cwd(), filePath);

    if (!fs.existsSync(fullPath)) {
      console.log(`⚠️  File not found: ${filePath}`);
      return 0;
    }

    let content = fs.readFileSync(fullPath, "utf8");
    const originalContent = content;
    let fileFixCount = 0;

    // Apply each pattern
    patterns.forEach(({ pattern, replacement, description }) => {
      const matches = content.match(pattern);
      if (matches) {
        content = content.replace(pattern, replacement);
        fileFixCount += matches.length;
        console.log(`  ✓ ${description}: ${matches.length} instances`);
      }
    });

    // Only write if changes were made
    if (content !== originalContent) {
      fs.writeFileSync(fullPath, content, "utf8");
      fixedFiles.push(filePath);
      console.log(`✅ Fixed ${fileFixCount} issues in ${filePath}`);
      return fileFixCount;
    }

    return 0;
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return 0;
  }
}

console.log("🔧 Starting critical error fixes...\n");

// Process target files
targetFiles.forEach((file) => {
  console.log(`Processing ${file}...`);
  totalFixed += fixFile(file);
  console.log("");
});

// Summary
console.log("=".repeat(60));
console.log("✨ Fix Summary:");
console.log(`  Files fixed: ${fixedFiles.length}`);
console.log(`  Total fixes: ${totalFixed}`);
console.log("=".repeat(60));

if (fixedFiles.length > 0) {
  console.log("\n📝 Files modified:");
  fixedFiles.forEach((file) => console.log(`  - ${file}`));
}

process.exit(0);

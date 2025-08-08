#!/usr/bin/env node

/**
 * Fix Complex Parsing Errors in TypeScript/TSX Files
 * Comprehensive approach to fix malformed syntax
 */

const fs = require("fs");
const path = require("path");

// Track fixes
let totalFixed = 0;
const fixedFiles = [];

// Complex patterns that need fixing
const complexPatterns = [
  // Trailing quote at end of array/string
  {
    pattern: /\]'$/gm,
    replacement: "]",
    description: "Fixed trailing quote after array",
  },
  // Trailing quote after number
  {
    pattern: /(\d)'$/gm,
    replacement: "$1",
    description: "Fixed trailing quote after number",
  },
  // Malformed function parameters
  {
    pattern: /\(_value:\s+number\),\s*_{/g,
    replacement: "(value: number) => {",
    description: "Fixed malformed arrow function",
  },
  // Fix underscore prefixed parameters
  {
    pattern: /\(_([a-zA-Z]+)/g,
    replacement: "($1",
    description: "Fixed underscore prefix in parameters",
  },
  // Fix object destructuring with underscores
  {
    pattern: /,\s*_([a-zA-Z]+):/g,
    replacement: ", $1:",
    description: "Fixed underscore in object keys",
  },
  // Fix property assignments with underscores
  {
    pattern: /,\s*_([a-zA-Z]+)\s*=/g,
    replacement: ", $1 =",
    description: "Fixed underscore in assignments",
  },
  // Fix broken template literals
  {
    pattern: /\?:\s+'/g,
    replacement: "? '",
    description: "Fixed ternary operator spacing",
  },
  // Fix comparison operators with underscores
  {
    pattern: /,\s*_([a-zA-Z]+\.[a-zA-Z]+)/g,
    replacement: ", $1",
    description: "Fixed underscore in property access",
  },
];

// Target files with known issues
const targetFiles = [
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

    // Apply complex patterns
    complexPatterns.forEach(({ pattern, replacement, description }) => {
      const matches = content.match(pattern);
      if (matches) {
        content = content.replace(pattern, replacement);
        fileFixCount += matches.length;
        console.log(`  ✓ ${description}: ${matches.length} instances`);
      }
    });

    // Fix specific known issues
    // Fix CHART_COLORS line
    content = content.replace(
      /const _CHART_COLORS = \['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4', '#84cc16', '#f97316'\]'/g,
      "const CHART_COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4', '#84cc16', '#f97316']",
    );

    // Fix formatCurrency function
    content = content.replace(
      /const formatCurrency = \(_value:\s+number\),\s*_{\s*style:\s+'currency',\s*_currency:\s+'JPY',\s*_minimumFractionDigits:\s+0'\s*}\).format\(value\)/g,
      `const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
    minimumFractionDigits: 0
  }).format(value)
}`,
    );

    // Fix formatPercentage function
    content = content.replace(
      /const formatPercentage = \(value,\s*_payload,\s*_label\s*\}:\s*TooltipProps\)/g,
      "const formatPercentage = (value: number)",
    );

    // Fix CustomTooltip function
    content = content.replace(
      /\(_active\?,\s*_payload,\s*_label\s*\}:\s*TooltipProps\)/g,
      "({ active, payload, label }: any)",
    );

    // Fix MetricCard component props
    content = content.replace(
      /\(_title,\s*_value,\s*_icon,\s*_color,\s*_trend,\s*_description,\s*_status\s*\}\)/g,
      "({ title, value, icon, color, trend, description, status })",
    );

    // Fix InsightCard component
    content = content.replace(
      /\(_title,\s*_description,\s*_impact,\s*_confidence,\s*_type,\s*_action,\s*_priority\s*\}\)/g,
      "({ title, description, impact, confidence, type, action, priority })",
    );

    // Clean up remaining underscores in common patterns
    content = content.replace(/,\s*_/g, ", ");
    content = content.replace(/\(\s*_/g, "(");
    content = content.replace(/:\s*_/g, ": ");
    content = content.replace(/\s+_/g, " ");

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

console.log("🔧 Starting complex parsing fixes...\n");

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

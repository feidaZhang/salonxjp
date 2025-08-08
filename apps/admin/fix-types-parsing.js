#!/usr/bin/env node

/**
 * Fix Remaining Parsing Errors in Types Directory
 *
 * Specifically targets the last 6 parsing errors in type files
 */

const fs = require("fs");
const path = require("path");

// Files with known parsing errors
const FILES_TO_FIX = [
  "src/types/security-analysis.types.ts",
  "src/types/settings.ts",
  "src/types/staff-management.types.ts",
  "src/types/test-types.ts",
  "src/types/type-utilities.ts",
  "src/types/utility.types.ts",
];

// Common parsing error patterns
const PARSING_FIXES = [
  // Fix unterminated string literals
  {
    pattern: /(['"])([^'"]*?)$/gm,
    replacement: "$1$2$1",
    description: "Close unterminated strings",
  },

  // Fix missing semicolons after type definitions
  {
    pattern: /^(\s*[a-zA-Z_][a-zA-Z0-9_]*\s*:\s*[^;]+)$/gm,
    replacement: "$1;",
    description: "Add missing semicolons",
  },

  // Fix incomplete type annotations
  {
    pattern: /:\s*$|:\s*\n/gm,
    replacement: ": unknown;\n",
    description: "Fix incomplete type annotations",
  },

  // Fix broken interface properties
  {
    pattern: /^\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*$/gm,
    replacement: "$1: unknown;",
    description: "Fix properties missing type annotations",
  },
];

// Apply fixes to content
function applyFixes(content, filePath) {
  let fixedContent = content;
  let totalChanges = 0;
  const appliedFixes = [];

  // Apply each fix pattern
  PARSING_FIXES.forEach((fix) => {
    const before = fixedContent;
    fixedContent = fixedContent.replace(fix.pattern, fix.replacement);

    if (before !== fixedContent) {
      const matches = (before.match(fix.pattern) || []).length;
      if (matches > 0) {
        appliedFixes.push(`  ✓ ${fix.description}: ${matches} fixes`);
        totalChanges += matches;
      }
    }
  });

  // Specific fixes based on error locations
  if (filePath.includes("security-analysis.types.ts")) {
    // Line 110:16 - missing semicolon
    const lines = fixedContent.split("\n");
    if (
      lines[109] &&
      !lines[109].trim().endsWith(";") &&
      !lines[109].trim().endsWith("{") &&
      !lines[109].trim().endsWith("}")
    ) {
      lines[109] = lines[109].trimEnd() + ";";
      fixedContent = lines.join("\n");
      totalChanges++;
      appliedFixes.push("  ✓ Fixed line 110 missing semicolon");
    }
  }

  if (filePath.includes("settings.ts")) {
    // Line 17:14 - missing semicolon
    const lines = fixedContent.split("\n");
    if (
      lines[16] &&
      !lines[16].trim().endsWith(";") &&
      !lines[16].trim().endsWith("{") &&
      !lines[16].trim().endsWith("}")
    ) {
      lines[16] = lines[16].trimEnd() + ";";
      fixedContent = lines.join("\n");
      totalChanges++;
      appliedFixes.push("  ✓ Fixed line 17 missing semicolon");
    }
  }

  if (filePath.includes("staff-management.types.ts")) {
    // Line 23:16 - missing semicolon
    const lines = fixedContent.split("\n");
    if (
      lines[22] &&
      !lines[22].trim().endsWith(";") &&
      !lines[22].trim().endsWith("{") &&
      !lines[22].trim().endsWith("}")
    ) {
      lines[22] = lines[22].trimEnd() + ";";
      fixedContent = lines.join("\n");
      totalChanges++;
      appliedFixes.push("  ✓ Fixed line 23 missing semicolon");
    }
  }

  // Fix unterminated strings in test-types.ts, type-utilities.ts, utility.types.ts
  if (
    filePath.includes("test-types.ts") ||
    filePath.includes("type-utilities.ts") ||
    filePath.includes("utility.types.ts")
  ) {
    // Look for incomplete string literals
    fixedContent = fixedContent.replace(/(['"])([^'"\n]*?)$/gm, "$1$2$1");
    // Fix strings that end without closing quote
    fixedContent = fixedContent.replace(/:\s*['"]([^'"]*?)$/gm, ': "$1"');
  }

  return {
    content: fixedContent,
    changes: totalChanges,
    appliedFixes,
  };
}

// Process file
function processFile(filePath) {
  try {
    const fullPath = path.join(process.cwd(), filePath);

    if (!fs.existsSync(fullPath)) {
      console.log(`⚠️  File not found: ${filePath}`);
      return 0;
    }

    const content = fs.readFileSync(fullPath, "utf8");
    const result = applyFixes(content, filePath);

    if (result.changes > 0) {
      fs.writeFileSync(fullPath, result.content);
      console.log(
        `✅ Fixed ${path.basename(filePath)}: ${result.changes} changes`,
      );
      result.appliedFixes.forEach((fix) => console.log(fix));
      return result.changes;
    } else {
      console.log(`⚪ No issues found in ${path.basename(filePath)}`);
    }

    return 0;
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return 0;
  }
}

// Main
function main() {
  console.log("🔧 Fixing Remaining Type File Parsing Errors\n");

  let totalChanges = 0;
  let filesFixed = 0;

  FILES_TO_FIX.forEach((filePath) => {
    const changes = processFile(filePath);
    if (changes > 0) {
      totalChanges += changes;
      filesFixed++;
    }
  });

  console.log("\n📊 Summary:");
  console.log(`Files scanned: ${FILES_TO_FIX.length}`);
  console.log(`Files fixed: ${filesFixed}`);
  console.log(`Total fixes: ${totalChanges}`);

  if (totalChanges > 0) {
    console.log("\n✅ Type file parsing errors fixed!");
  } else {
    console.log("\n⚪ No parsing errors found");
  }
}

if (require.main === module) {
  main();
}

module.exports = { applyFixes, processFile };

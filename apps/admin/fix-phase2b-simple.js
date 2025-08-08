#!/usr/bin/env node

/**
 * Final Parsing Error Resolution - Phase 2B (Simplified)
 *
 * Fixes remaining unterminated strings and parsing issues
 */

const fs = require("fs");
const path = require("path");

// Simple patterns to fix final parsing errors
const FINAL_PARSING_FIXES = [
  // Fix strings that end with ' + without closing
  {
    pattern: /'([^']*?)'\s*\+\s*$/gm,
    replacement: "'$1'",
    description: "Remove trailing + from strings",
  },

  // Fix array elements with broken strings
  {
    pattern: /,\s*'([^']*?)'\s*\+\s*',/g,
    replacement: ", '$1',",
    description: "Fix array elements with broken strings",
  },

  // Fix test descriptions
  {
    pattern: /(it|describe|test)\('([^']*?)'\s*\+\s*',/g,
    replacement: "$1('$2',",
    description: "Fix test descriptions",
  },

  // Remove empty string concatenations
  {
    pattern: /\+\s*''\s*/g,
    replacement: "",
    description: "Remove empty string concatenations",
  },
];

// Apply fixes to content
function applyFinalFixes(content, filePath) {
  let fixedContent = content;
  let totalChanges = 0;
  const appliedFixes = [];

  FINAL_PARSING_FIXES.forEach((fix) => {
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

  return {
    content: fixedContent,
    changes: totalChanges,
    appliedFixes,
  };
}

// Process file
function processFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, "utf8");
    const result = applyFinalFixes(content, filePath);

    if (result.changes > 0) {
      fs.writeFileSync(filePath, result.content);
      console.log(
        `✅ Fixed ${path.basename(filePath)}: ${result.changes} changes`,
      );
      result.appliedFixes.forEach((fix) => console.log(fix));
      return result.changes;
    }

    return 0;
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return 0;
  }
}

// Find TypeScript files
function findFiles(dir) {
  const files = [];

  function scan(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);

      if (
        entry.isDirectory() &&
        !entry.name.startsWith(".") &&
        entry.name !== "node_modules"
      ) {
        scan(fullPath);
      } else if (
        entry.isFile() &&
        (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx"))
      ) {
        files.push(fullPath);
      }
    }
  }

  scan(dir);
  return files;
}

// Main
function main() {
  console.log("🔧 Final Parsing Error Resolution - Phase 2B (Simplified)\n");

  const srcDir = path.join(process.cwd(), "src");

  if (!fs.existsSync(srcDir)) {
    console.error("❌ Source directory not found:", srcDir);
    process.exit(1);
  }

  const files = findFiles(srcDir);
  console.log(`📁 Found ${files.length} TypeScript files\n`);

  let totalChanges = 0;
  let filesFixed = 0;

  // Process all files
  files.forEach((filePath) => {
    const changes = processFile(filePath);
    if (changes > 0) {
      totalChanges += changes;
      filesFixed++;
    }
  });

  console.log("\n📊 Summary:");
  console.log(`Files scanned: ${files.length}`);
  console.log(`Files fixed: ${filesFixed}`);
  console.log(`Total fixes: ${totalChanges}`);

  if (totalChanges > 0) {
    console.log("\n✅ Final parsing fixes complete!");
  } else {
    console.log("\n⚪ No parsing errors found");
  }
}

if (require.main === module) {
  main();
}

module.exports = { applyFinalFixes, processFile };

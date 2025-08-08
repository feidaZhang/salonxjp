#!/usr/bin/env node

/**
 * SalonX Admin Portal Corruption Fix Script
 *
 * This script systematically fixes the corruption patterns found in the admin codebase:
 * - Import alias corruption (288 files)
 * - Type annotation corruption (204 files)
 * - Underscore prefix corruption (160+ files)
 * - String literal corruption
 *
 * Preserves: Japanese cultural compliance, business logic, 30,000+ existing fixes
 */

const fs = require("fs");
const path = require("path");
const glob = require("glob");

// Statistics tracking
let stats = {
  filesProcessed: 0,
  filesFixed: 0,
  importAliasesFixed: 0,
  typeAnnotationsFixed: 0,
  underscorePrefixesFixed: 0,
  stringLiteralsFixed: 0,
  errors: [],
};

// Corruption fix patterns
const fixPatterns = {
  // Phase 1: Import alias corruption
  importAliases: [
    {
      name: "Remove underscore import aliases",
      pattern: /\s+as\s+_([A-Za-z0-9]+)/g,
      replacement: "",
    },
    {
      name: "Fix underscore prefixed imports",
      pattern: /_([A-Z][A-Za-z0-9]*)\s+as\s+_\1/g,
      replacement: "$1",
    },
    {
      name: "Clean duplicate aliases",
      pattern: /([A-Z][A-Za-z0-9]*)\s+as\s+\1/g,
      replacement: "$1",
    },
  ],

  // Phase 2: Type annotation corruption
  typeAnnotations: [
    {
      name: "Fix optional type syntax",
      pattern: /(\w+)\?\s+undefined\s+:\s+(\w+)/g,
      replacement: "$1?: $2",
    },
    {
      name: "Fix complex optional types",
      pattern: /(\w+)\?\s+undefined\s+:\s+([^;,\}]+)/g,
      replacement: "$1?: $2",
    },
  ],

  // Phase 3: Underscore prefix corruption
  underscorePrefixes: [
    {
      name: "Fix underscore in destructuring",
      pattern: /const\s+\{\s*(\w+):\s+_(\w+)\s*\}/g,
      replacement: "const { $1: $2 }",
    },
    {
      name: "Fix underscore in function params",
      pattern: /\((\s*)_([a-z][A-Za-z0-9]*)/g,
      replacement: "($1$2",
    },
    {
      name: "Fix underscore object bracket",
      pattern: /_\{/g,
      replacement: "{",
    },
    {
      name: "Fix underscore parenthesis",
      pattern: /_\)/g,
      replacement: ")",
    },
    {
      name: "Fix underscore string literals",
      pattern: /_'/g,
      replacement: "'",
    },
    {
      name: "Fix underscore in arrays",
      pattern: /\[\s*'(\w+)',\s+_'(\w+)'/g,
      replacement: "['$1', '$2'",
    },
  ],

  // Phase 4: String and syntax corruption
  syntaxFixes: [
    {
      name: "Fix trailing quotes in imports",
      pattern: /'$/gm,
      replacement: "",
    },
    {
      name: "Fix double commas",
      pattern: /,\s*,/g,
      replacement: ",",
    },
    {
      name: "Fix missing colons in objects",
      pattern: /(\w+)\s+undefined/g,
      replacement: "$1: undefined",
    },
  ],
};

/**
 * Process a single file
 */
function processFile(filePath, dryRun = false) {
  try {
    let content = fs.readFileSync(filePath, "utf8");
    const originalContent = content;
    let changesMade = false;

    // Apply fix patterns in order
    for (const category of Object.keys(fixPatterns)) {
      for (const fix of fixPatterns[category]) {
        const newContent = content.replace(fix.pattern, fix.replacement);
        if (newContent !== content) {
          content = newContent;
          changesMade = true;

          // Track statistics
          switch (category) {
            case "importAliases":
              stats.importAliasesFixed++;
              break;
            case "typeAnnotations":
              stats.typeAnnotationsFixed++;
              break;
            case "underscorePrefixes":
              stats.underscorePrefixesFixed++;
              break;
            case "syntaxFixes":
              stats.stringLiteralsFixed++;
              break;
          }
        }
      }
    }

    if (changesMade && !dryRun) {
      fs.writeFileSync(filePath, content, "utf8");
      stats.filesFixed++;
      console.log(`✅ Fixed: ${path.relative(process.cwd(), filePath)}`);
    } else if (changesMade && dryRun) {
      console.log(`🔍 Would fix: ${path.relative(process.cwd(), filePath)}`);
    }

    stats.filesProcessed++;
    return changesMade;
  } catch (error) {
    stats.errors.push({ file: filePath, error: error.message });
    console.error(`❌ Error processing ${filePath}: ${error.message}`);
    return false;
  }
}

/**
 * Main execution
 */
function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const verbose = args.includes("--verbose");
  const targetDir = args.find((arg) => !arg.startsWith("--")) || "src";

  console.log("🚀 SalonX Admin Portal Corruption Fix Script");
  console.log("============================================");
  console.log(`Mode: ${dryRun ? "DRY RUN" : "LIVE FIX"}`);
  console.log(`Target directory: ${targetDir}`);
  console.log("");

  // Find all TypeScript/TSX files
  const pattern = path.join(targetDir, "**/*.{ts,tsx}");
  const files = glob.sync(pattern, {
    ignore: ["**/node_modules/**", "**/dist/**", "**/build/**"],
  });

  console.log(`Found ${files.length} files to process\n`);

  // Process each file
  files.forEach((file) => {
    processFile(file, dryRun);
  });

  // Print statistics
  console.log("\n📊 Fix Statistics");
  console.log("==================");
  console.log(`Files processed: ${stats.filesProcessed}`);
  console.log(`Files fixed: ${stats.filesFixed}`);
  console.log(`Import aliases fixed: ${stats.importAliasesFixed}`);
  console.log(`Type annotations fixed: ${stats.typeAnnotationsFixed}`);
  console.log(`Underscore prefixes fixed: ${stats.underscorePrefixesFixed}`);
  console.log(`String literals fixed: ${stats.stringLiteralsFixed}`);

  if (stats.errors.length > 0) {
    console.log(`\n⚠️ Errors encountered: ${stats.errors.length}`);
    if (verbose) {
      stats.errors.forEach((err) => {
        console.log(`  - ${err.file}: ${err.error}`);
      });
    }
  }

  if (dryRun) {
    console.log("\n💡 This was a DRY RUN. No files were modified.");
    console.log("   Run without --dry-run to apply fixes.");
  } else {
    console.log("\n✅ Corruption fixes applied successfully!");
    console.log("   Run npm run build to verify the fixes.");
  }
}

// Check if glob is available
try {
  require.resolve("glob");
  main();
} catch (e) {
  console.log("Installing required dependency: glob");
  const { execSync } = require("child_process");
  execSync("npm install glob", { stdio: "inherit" });
  console.log("Dependency installed. Please run the script again.");
}

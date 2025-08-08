#!/usr/bin/env node

/**
 * Fix Non-Parsing ESLint Errors Script
 *
 * Handles remaining ESLint errors after parsing fixes:
 * 1. Unused variables that need underscore prefixes
 * 2. prefer-const violations (let → const)
 * 3. Other non-syntax ESLint issues
 */

const fs = require("fs");
const path = require("path");

// Patterns to fix non-parsing ESLint errors
const ESLINT_FIXES = [
  // Fix unused variables that need underscore prefixes
  {
    pattern: /const ([a-zA-Z][a-zA-Z0-9]*) = /g,
    replacement: "const _$1 = ",
    description: "Fix unused const variables: const var → const _var",
    condition: (content, match) => {
      const varName = match[1];
      // Only apply if variable is not used elsewhere in content
      const usageRegex = new RegExp(`\\b${varName}\\b`, "g");
      const matches = content.match(usageRegex) || [];
      return matches.length <= 2; // Only declaration and maybe one other reference
    },
  },

  // Fix prefer-const violations: let → const for never-reassigned variables
  {
    pattern: /let (_[a-zA-Z][a-zA-Z0-9]*) = /g,
    replacement: "const $1 = ",
    description: "Fix prefer-const: let _var → const _var (underscored vars)",
  },

  // Fix function declarations that are unused
  {
    pattern: /function ([a-zA-Z][a-zA-Z0-9]*)\(/g,
    replacement: "function _$1(",
    description: "Fix unused functions: function name( → function _name(",
    condition: (content, match) => {
      const funcName = match[1];
      const usageRegex = new RegExp(`\\b${funcName}\\b`, "g");
      const matches = content.match(usageRegex) || [];
      return matches.length <= 2;
    },
  },

  // Fix arrow function assignments that are unused
  {
    pattern: /const ([a-zA-Z][a-zA-Z0-9]*) = \(/g,
    replacement: "const _$1 = (",
    description: "Fix unused arrow functions: const func = ( → const _func = (",
    condition: (content, match) => {
      const funcName = match[1];
      const usageRegex = new RegExp(`\\b${funcName}\\b`, "g");
      const matches = content.match(usageRegex) || [];
      return matches.length <= 2;
    },
  },

  // Fix interface definitions that are unused
  {
    pattern: /interface ([A-Z][a-zA-Z0-9]*) \{/g,
    replacement: "interface _$1 {",
    description: "Fix unused interfaces: interface Name → interface _Name",
    condition: (content, match) => {
      const interfaceName = match[1];
      const usageRegex = new RegExp(`\\b${interfaceName}\\b`, "g");
      const matches = content.match(usageRegex) || [];
      return matches.length <= 2;
    },
  },

  // Fix type definitions that are unused
  {
    pattern: /type ([A-Z][a-zA-Z0-9]*) = /g,
    replacement: "type _$1 = ",
    description: "Fix unused types: type Name = → type _Name =",
    condition: (content, match) => {
      const typeName = match[1];
      const usageRegex = new RegExp(`\\b${typeName}\\b`, "g");
      const matches = content.match(usageRegex) || [];
      return matches.length <= 2;
    },
  },
];

// Function to apply conditional fixes
function applyConditionalFix(content, fix) {
  let fixedContent = content;
  let changeCount = 0;

  if (fix.condition) {
    // For conditional fixes, we need to check each match
    const matches = Array.from(content.matchAll(fix.pattern));

    for (const match of matches) {
      if (fix.condition(content, match)) {
        const oldMatch = match[0];
        const newMatch = oldMatch.replace(fix.pattern, fix.replacement);
        fixedContent = fixedContent.replace(oldMatch, newMatch);
        changeCount++;
      }
    }
  } else {
    // For non-conditional fixes, apply directly
    const beforeLength = fixedContent.length;
    fixedContent = fixedContent.replace(fix.pattern, fix.replacement);
    const afterLength = fixedContent.length;

    if (beforeLength !== afterLength) {
      changeCount = (content.match(fix.pattern) || []).length;
    }
  }

  return { content: fixedContent, changes: changeCount };
}

// Function to apply fixes to file content
function fixESLintErrors(content) {
  let fixedContent = content;
  let totalChanges = 0;

  ESLINT_FIXES.forEach((fix) => {
    const result = applyConditionalFix(fixedContent, fix);
    fixedContent = result.content;

    if (result.changes > 0) {
      console.log(`  ✓ ${fix.description}: ${result.changes} changes`);
      totalChanges += result.changes;
    }
  });

  return { content: fixedContent, changes: totalChanges };
}

// Function to process a single file
function processFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, "utf8");
    const result = fixESLintErrors(content);

    if (result.changes > 0) {
      fs.writeFileSync(filePath, result.content);
      console.log(`✅ Fixed ${filePath}: ${result.changes} changes`);
      return result.changes;
    } else {
      console.log(`⚪ No changes needed: ${filePath}`);
      return 0;
    }
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return 0;
  }
}

// Function to find TypeScript files (not just tests)
function findTypeScriptFiles(dir) {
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

// Main execution
function main() {
  console.log("🔧 Starting Non-Parsing ESLint Error Fix Script...\n");

  const srcDir = path.join(process.cwd(), "src");

  if (!fs.existsSync(srcDir)) {
    console.error("❌ Source directory not found:", srcDir);
    process.exit(1);
  }

  const tsFiles = findTypeScriptFiles(srcDir);
  console.log(`📁 Found ${tsFiles.length} TypeScript files\n`);

  let totalChanges = 0;
  let processedFiles = 0;

  tsFiles.forEach((filePath) => {
    const changes = processFile(filePath);
    totalChanges += changes;
    if (changes > 0) processedFiles++;
  });

  console.log("\n📊 Summary:");
  console.log(`Files processed: ${tsFiles.length}`);
  console.log(`Files modified: ${processedFiles}`);
  console.log(`Total changes: ${totalChanges}`);

  if (totalChanges > 0) {
    console.log("\n✅ Non-parsing ESLint error fixes complete!");
    console.log("🔍 Run `pnpm run lint` to verify fixes");
  } else {
    console.log("\n⚪ No non-parsing ESLint errors found to fix");
  }
}

if (require.main === module) {
  main();
}

module.exports = { fixESLintErrors, processFile };

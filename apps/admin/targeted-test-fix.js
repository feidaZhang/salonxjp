#!/usr/bin/env node

/**
 * Targeted Test Fix Script
 * Fixes specific malformed userEvent patterns
 */

const fs = require("fs");
const path = require("path");
const glob = require("glob");

const testFiles = glob.sync("src/**/*.test.{ts,tsx}", { cwd: process.cwd() });

console.log(`Found ${testFiles.length} test files to fix targeted patterns...`);

let fixedCount = 0;

testFiles.forEach((file) => {
  const filePath = path.join(process.cwd(), file);
  let content = fs.readFileSync(filePath, "utf8");
  let originalContent = content;

  // Fix the specific malformed pattern: const user = const user = userEvent.setup(); await user.setup()
  content = content.replace(
    /const user = const user = userEvent\.setup\(\);\s*await user\.setup\(\)/g,
    "const user = userEvent.setup()",
  );

  // Fix similar pattern variations
  content = content.replace(
    /const user = const user = userEvent\.setup\(\);\s*await user\./g,
    "const user = userEvent.setup(); await user.",
  );

  // Fix hanging patterns that end with incomplete calls
  content = content.replace(
    /const user = userEvent\.setup\(\);\s*await user\.$/gm,
    "// userEvent setup removed - was causing syntax errors",
  );

  // Fix duplicate const declarations
  content = content.replace(
    /const user = const user = userEvent\.setup\(\);/g,
    "const user = userEvent.setup();",
  );

  // Remove incomplete userEvent calls that are causing TS1109 errors
  content = content.replace(/\s+const user = userEvent\.setup\(\);\s*$/gm, "");

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content);
    fixedCount++;
    console.log(`Fixed targeted patterns in: ${file}`);
  }
});

console.log(`\nFixed targeted patterns in ${fixedCount} files.`);
console.log(`Total test files processed: ${testFiles.length}`);

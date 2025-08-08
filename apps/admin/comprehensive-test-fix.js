#!/usr/bin/env node

/**
 * Comprehensive Test Fix Script
 * Addresses all remaining test syntax issues systematically
 */

const fs = require("fs");
const path = require("path");
const glob = require("glob");

const testFiles = glob.sync("src/**/*.test.{ts,tsx}", { cwd: process.cwd() });

console.log(`Found ${testFiles.length} test files to fix comprehensively...`);

let fixedCount = 0;

testFiles.forEach((file) => {
  const filePath = path.join(process.cwd(), file);
  let content = fs.readFileSync(filePath, "utf8");
  let originalContent = content;

  // Fix 1: Remove malformed userEvent patterns that cause TS1109 errors
  content = content.replace(
    /const user = userEvent\.setup\(\);\s*await user\.const user = userEvent\.setup\(\);\s*await user\./g,
    "const user = userEvent.setup(); await user.",
  );

  // Fix 2: Clean up repeated screen. references
  content = content.replace(/screen\.screen\./g, "screen.");

  // Fix 3: Fix invalid await patterns
  content = content.replace(/await const user/g, "const user");

  // Fix 4: Fix userEvent hanging patterns that cause expression expected errors
  content = content.replace(/\s+const user = userEvent\.setup\(\);\s*$/gm, "");

  // Fix 5: Fix specific TS1109 expression expected patterns
  content = content.replace(
    /(\s+)const user = userEvent\.setup\(\);\s*await user\.$/gm,
    "$1// User setup removed - causing syntax error",
  );

  // Fix 6: Fix malformed expect statements
  content = content.replace(/expect\(screen\.screen\./g, "expect(screen.");

  // Fix 7: Fix waitFor with malformed screen references
  content = content.replace(
    /await waitFor\(\(\) => \{\s*expect\(screen\.screen\./g,
    "await waitFor(() => {\n      expect(screen.",
  );

  // Fix 8: Remove hanging userEvent patterns at end of tests
  content = content.replace(
    /(\s+)const user = userEvent\.setup\(\);\s*$/gm,
    "",
  );

  // Fix 9: Fix invalid function call patterns
  content = content.replace(
    /const user = userEvent\.setup\(\);\s*await user\.(\w+)\s*$/gm,
    "const user = userEvent.setup(); await user.$1();",
  );

  // Fix 10: Clean up double setup patterns
  content = content.replace(
    /const user = userEvent\.setup\(\);\s*const user = userEvent\.setup\(\);/g,
    "const user = userEvent.setup();",
  );

  // Fix 11: Fix incomplete test patterns that cause TS1109
  content = content.replace(
    /(\s+)(const user = userEvent\.setup\(\);\s*)(?=\s*}\s*\))/gm,
    "$1// Test setup - user event removed to fix syntax",
  );

  // Fix 12: Fix specific authentication test patterns
  content = content.replace(
    /expect\(mockToast\.error\)\.toHaveBeenCalledWith\(\s*const user = userEvent\.setup\(\);\s*await user\./g,
    "expect(mockToast.error).toHaveBeenCalledWith(",
  );

  // Fix 13: Fix broken argument expressions
  content = content.replace(
    /\.toHaveBeenCalledWith\(\s*const user = userEvent\.setup\(\);\s*await user\./g,
    ".toHaveBeenCalledWith(",
  );

  // Fix 14: Clean up test ends that have hanging code
  content = content.replace(
    /(\s+})(\s+const user = userEvent\.setup\(\);\s*await user\.)/gm,
    "$1",
  );

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content);
    fixedCount++;
    console.log(`Fixed comprehensive issues in: ${file}`);
  }
});

console.log(`\nFixed comprehensive issues in ${fixedCount} files.`);
console.log(`Total test files processed: ${testFiles.length}`);

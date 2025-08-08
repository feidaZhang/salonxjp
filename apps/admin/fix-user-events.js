#!/usr/bin/env node

/**
 * Fix User Event Issues
 * Properly fixes userEvent setup patterns
 */

const fs = require("fs");
const path = require("path");
const glob = require("glob");

const testFiles = glob.sync("src/**/*.test.{ts,tsx}", { cwd: process.cwd() });

console.log(`Found ${testFiles.length} test files to fix user events...`);

let fixedCount = 0;

testFiles.forEach((file) => {
  const filePath = path.join(process.cwd(), file);
  let content = fs.readFileSync(filePath, "utf8");
  let originalContent = content;

  // Fix userEvent patterns - create user once per test
  content = content.replace(
    /const user = userEvent\.setup\(\); await user\.const user = userEvent\.setup\(\); await user\./g,
    "user.",
  );
  content = content.replace(
    /await const user = userEvent\.setup\(\); await user\./g,
    "await user.",
  );
  content = content.replace(
    /const user = userEvent\.setup\(\); await user\./g,
    "await user.",
  );

  // Ensure user is setup at test start
  content = content.replace(
    /it\('([^']*)', async \(\) => \{/g,
    (match, testName) => {
      return `it('${testName}', async () => {
      const user = userEvent.setup()`;
    },
  );

  // Clean up consecutive user setups
  content = content.replace(
    /const user = userEvent\.setup\(\)\s*const user = userEvent\.setup\(\)/g,
    "const user = userEvent.setup()",
  );

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content);
    fixedCount++;
    console.log(`Fixed user events in: ${file}`);
  }
});

console.log(`\nFixed user events in ${fixedCount} files.`);

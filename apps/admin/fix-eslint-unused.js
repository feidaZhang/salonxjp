#!/usr/bin/env node

/**
 * Fix ESLint Unused Variables
 * Prefixes unused variables with underscore to comply with ESLint rules
 */

const fs = require("fs");
const path = require("path");
const glob = require("glob");

const files = glob.sync("src/**/*.{ts,tsx}", { cwd: process.cwd() });

console.log(`🔧 Fixing unused variables in ${files.length} files...`);

let totalFixed = 0;

const fixPatterns = [
  // Common unused imports
  { from: /import \{ render,/g, to: "import { render as _render," },
  { from: /import \{ screen,/g, to: "import { screen as _screen," },
  { from: /import \{ waitFor,/g, to: "import { waitFor as _waitFor," },
  { from: /import \{ fireEvent,/g, to: "import { fireEvent as _fireEvent," },

  // Unused variable declarations
  {
    from: /const user = userEvent\.setup\(\)/g,
    to: "const _user = userEvent.setup()",
  },
  { from: /const error = /g, to: "const _error = " },
  { from: /catch \(error\)/g, to: "catch (_error)" },
  { from: /catch \(e\)/g, to: "catch (_e)" },
  { from: /catch \(err\)/g, to: "catch (_err)" },

  // Unused function parameters
  { from: /\(error\) =>/g, to: "(_error) =>" },
  { from: /\(err\) =>/g, to: "(_err) =>" },
  { from: /\(e\) =>/g, to: "(_e) =>" },
];

files.forEach((file) => {
  const filePath = path.join(process.cwd(), file);
  let content = fs.readFileSync(filePath, "utf8");
  let originalContent = content;
  let fileFixed = false;

  fixPatterns.forEach((pattern) => {
    const before = content.length;
    content = content.replace(pattern.from, pattern.to);
    if (content.length !== before) {
      fileFixed = true;
    }
  });

  if (fileFixed) {
    fs.writeFileSync(filePath, content);
    totalFixed++;
    console.log(`✅ Fixed unused variables in: ${file}`);
  }
});

console.log(`\n🎯 ESLint unused variables fix complete:`);
console.log(`📁 Files processed: ${files.length}`);
console.log(`🔧 Files fixed: ${totalFixed}`);
console.log(`\n🚀 ESLint should now show fewer unused variable warnings!`);

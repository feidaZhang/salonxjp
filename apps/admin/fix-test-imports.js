#!/usr/bin/env node

/**
 * Fix Missing Test Imports Script
 * Adds React Testing Library imports to all test files
 */

const fs = require("fs");
const path = require("path");
const glob = require("glob");

// Find all test files
const testFiles = glob.sync("src/**/*.test.{ts,tsx}", { cwd: process.cwd() });

console.log(`Found ${testFiles.length} test files to fix...`);

const REQUIRED_IMPORTS = `import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
`;

let fixedCount = 0;

testFiles.forEach((file) => {
  const filePath = path.join(process.cwd(), file);
  let content = fs.readFileSync(filePath, "utf8");

  // Check if file already has React Testing Library imports
  const hasRTL = content.includes("@testing-library/react");
  const hasUserEvent = content.includes("@testing-library/user-event");
  const hasJestDom = content.includes("@testing-library/jest-dom");

  if (!hasRTL || !hasUserEvent || !hasJestDom) {
    // Find the first import statement or the beginning of the file
    const importMatch = content.match(/^import\s+/m);
    const insertIndex = importMatch ? content.indexOf(importMatch[0]) : 0;

    // Insert required imports
    const beforeInsert = content.substring(0, insertIndex);
    const afterInsert = content.substring(insertIndex);

    // Only add missing imports
    let importsToAdd = "";
    if (!hasRTL)
      importsToAdd +=
        "import { render, screen, waitFor, fireEvent } from '@testing-library/react';\n";
    if (!hasUserEvent)
      importsToAdd += "import userEvent from '@testing-library/user-event';\n";
    if (!hasJestDom) importsToAdd += "import '@testing-library/jest-dom';\n";

    content = beforeInsert + importsToAdd + "\n" + afterInsert;

    // Also fix common test patterns
    content = content.replace(/screen\./g, "screen."); // Ensure screen usage
    content = content.replace(/getByTestId/g, "screen.getByTestId");
    content = content.replace(/getByText/g, "screen.getByText");
    content = content.replace(/getByRole/g, "screen.getByRole");

    // Fix user event setup
    content = content.replace(
      /user\./g,
      "const user = userEvent.setup(); await user.",
    );

    fs.writeFileSync(filePath, content);
    fixedCount++;
    console.log(`Fixed: ${file}`);
  }
});

console.log(`\nFixed imports in ${fixedCount} files.`);
console.log(`Total test files processed: ${testFiles.length}`);

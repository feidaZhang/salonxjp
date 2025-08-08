#!/usr/bin/env node

/**
 * Final Build Blockers Fix
 *
 * Fixes the last remaining syntax errors preventing production build
 */

const fs = require("fs");
const path = require("path");

// Patterns to fix final build blockers
const finalFixes = [
  {
    // Fix double quotes in imports
    pattern: /from '([^']+)''/g,
    replacement: "from '$1'",
  },
  {
    // Fix React import
    pattern: /import React from 'react''/g,
    replacement: "import React from 'react'",
  },
  {
    // Fix other imports with double quotes
    pattern: /' from '([^']+)''/g,
    replacement: "' from '$1'",
  },
  {
    // Fix export statements with underscores
    pattern: /export default function _([A-Za-z]+)/g,
    replacement: "export default function $1",
  },
  {
    // Fix component definitions with underscores
    pattern: /const _([A-Z][A-Za-z]+) = /g,
    replacement: "const $1 = ",
  },
  {
    // Fix variable declarations with underscores
    pattern: /const _([a-z][A-Za-z]*) = /g,
    replacement: "const $1 = ",
  },
  {
    // Fix arrow function parameters
    pattern: /\(_([a-zA-Z]+)\)/g,
    replacement: "($1)",
  },
];

// Files to check and fix
const criticalDirs = ["src/app", "src/components", "src/lib"];

let totalFixed = 0;
const results = [];

console.log("🔧 Fixing final build blockers...\n");

// Function to recursively find all TypeScript/TSX files
function findFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);

  files.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      findFiles(filePath, fileList);
    } else if (file.endsWith(".ts") || file.endsWith(".tsx")) {
      fileList.push(filePath);
    }
  });

  return fileList;
}

// Process each directory
criticalDirs.forEach((dir) => {
  const fullDir = path.join(__dirname, dir);

  if (!fs.existsSync(fullDir)) {
    console.log(`⚠️  Directory not found: ${dir}`);
    return;
  }

  const files = findFiles(fullDir);

  files.forEach((filePath) => {
    let content = fs.readFileSync(filePath, "utf8");
    const originalContent = content;
    let fixCount = 0;

    // Apply fixes
    finalFixes.forEach((fix) => {
      const matches = content.match(fix.pattern);
      if (matches) {
        content = content.replace(fix.pattern, fix.replacement);
        fixCount += matches.length;
      }
    });

    // Additional specific fixes for common patterns

    // Fix layout.tsx specific issues
    if (filePath.includes("layout.tsx")) {
      // Fix imports in layout files
      content = content.replace(/import ([^;]+)''\n/g, "import $1'\n");
      content = content.replace(/from '@\/([^']+)''/g, "from '@/$1'");
    }

    // Fix page.tsx specific issues
    if (filePath.includes("page.tsx")) {
      // Fix 'use client' directive
      if (content.startsWith("'use client''")) {
        content = "'use client'\n" + content.substring("'use client''".length);
        fixCount++;
      }
    }

    if (content !== originalContent) {
      fs.writeFileSync(filePath, content);
      totalFixed += fixCount;
      const relativePath = path.relative(__dirname, filePath);
      results.push({ file: relativePath, fixes: fixCount });
      console.log(`✅ ${relativePath}: ${fixCount} fixes`);
    }
  });
});

// Summary
console.log("\n===========================================");
console.log("Final Build Blocker Fixes Summary");
console.log("===========================================");
console.log(`Total fixes applied: ${totalFixed}`);

if (results.length > 0) {
  console.log("\nFiles fixed:");
  results.forEach((result) => {
    console.log(`  - ${result.file}: ${result.fixes} fixes`);
  });
}

console.log("\n✅ Final build blocker fixes complete!");
console.log('Next step: Run "pnpm run build" to test production build');

// Test build
const { execSync } = require("child_process");
console.log("\n🔍 Testing build...");
try {
  const buildOutput = execSync("pnpm run build 2>&1", {
    encoding: "utf8",
    maxBuffer: 1024 * 1024 * 10,
  });

  if (buildOutput.includes("Compiled successfully")) {
    console.log("✅ BUILD SUCCESSFUL! 🎉");
    console.log("Production build is now working!");
  } else if (buildOutput.includes("Failed to compile")) {
    console.log("⚠️  Build still has errors.");
    // Extract and show first error
    const errorMatch = buildOutput.match(/Error: .*/);
    if (errorMatch) {
      console.log("First error: " + errorMatch[0]);
    }
  } else {
    console.log(
      'ℹ️  Build output unclear, check manually with "pnpm run build"',
    );
  }
} catch (error) {
  console.log('⚠️  Build failed. Check errors with "pnpm run build"');
  // Show first few lines of error
  if (error.stdout) {
    const lines = error.stdout.split("\n").slice(0, 20);
    console.log("\nBuild output (first 20 lines):");
    console.log(lines.join("\n"));
  }
}

#!/usr/bin/env node

/**
 * Advanced Parsing Error Fix Script
 *
 * Handles complex parsing errors that previous scripts missed:
 * - Malformed arrow functions with mixed syntax
 * - Broken template literals and string concatenation
 * - Incorrect destructuring patterns
 * - Malformed JSX expressions
 * - Complex type annotation issues
 */

const fs = require("fs");
const path = require("path");

// Advanced pattern fixes for complex parsing errors
const ADVANCED_FIXES = [
  // Fix malformed arrow function patterns
  {
    pattern: /,\s*_([a-zA-Z][a-zA-Z0-9]*)\)\s*=>\s*{/g,
    replacement: ", $1) => {",
    description:
      "Fix malformed arrow functions: , _param) => { → , param) => {",
  },

  // Fix comparison operators with underscored variables
  {
    pattern:
      />\s*([a-zA-Z][a-zA-Z0-9]*)\.\s*([a-zA-Z][a-zA-Z0-9]*)\s*,\s*_([a-zA-Z][a-zA-Z0-9]*)\)/g,
    replacement: "=== '$1').reduce((total, $3)",
    description: "Fix malformed filter/reduce patterns",
  },

  // Fix broken template literals
  {
    pattern: /_([0-9]+)',\s*_([a-zA-Z])/g,
    replacement: "$1', $2",
    description: "Fix broken template literals in test data",
  },

  // Fix malformed time strings
  {
    pattern: /'([0-9]{1,2}):(\s+)([0-9]{2})'/g,
    replacement: "'$1:$3'",
    description: 'Fix time format with spaces: "10: 00" → "10:00"',
  },

  // Fix array/object property access
  {
    pattern: /,\s*_([a-zA-Z][a-zA-Z0-9]*):(\s*{)/g,
    replacement: ", $1:$2",
    description: "Fix object property definitions",
  },

  // Fix JSX expression issues
  {
    pattern: /<([a-zA-Z][a-zA-Z0-9]*)\s*=\s*"([^"]+)"\s*>/g,
    replacement: '<$1 data-testid="$2">',
    description: "Fix malformed JSX elements",
  },

  // Fix broken imports with underscores
  {
    pattern: /import\s*{\s*([^}]*)\s*as\s*_([^}]*)\s*}/g,
    replacement: (match, imports) => {
      const fixed = imports
        .split(",")
        .map((imp) => {
          const parts = imp.trim().split(/\s+as\s+/);
          if (parts.length === 2) {
            return `${parts[0].trim()} as _${parts[1].trim().replace(/^_+/, "")}`;
          }
          return imp.trim();
        })
        .join(", ");
      return `import { ${fixed} }`;
    },
    description: "Fix import statements with underscore aliases",
  },

  // Fix filter/reduce patterns
  {
    pattern: /\.filter\(cat\s*=\s*>\s*cat\.status\s*,/g,
    replacement: ".filter(cat => cat.status === 'IMPLEMENTED').reduce((total,",
    description: "Fix malformed filter expressions",
  },

  // Fix broken function calls
  {
    pattern: /jest\.fn____\(/g,
    replacement: "jest.fn(",
    description: "Fix multiple underscores in jest.fn calls",
  },

  // Fix parsing errors in type definitions
  {
    pattern: /:\s*boolean}\)\s*=>\s*MockSupabaseQuery>/g,
    replacement: ": boolean }) => MockSupabaseQuery>",
    description: "Fix type definition syntax",
  },

  // Fix malformed array destructuring
  {
    pattern: /const\s+_?\[([^,\]]+),\s*_([^\]]+)\]/g,
    replacement: "const [$1, $2]",
    description: "Fix array destructuring with underscores",
  },

  // Fix broken string literals
  {
    pattern: /'\s*\+\s*'/g,
    replacement: "",
    description: "Fix broken string concatenation",
  },

  // Fix malformed async functions
  {
    pattern: /,\s*_async\s*\(\)/g,
    replacement: ", async ()",
    description: "Fix async function declarations",
  },

  // Fix broken conditional expressions
  {
    pattern: /\?\s*:\s*([a-zA-Z])/g,
    replacement: "? undefined : $1",
    description: "Fix ternary operators missing true branch",
  },

  // Fix malformed object spreads
  {
    pattern: /\.\.\._([a-zA-Z][a-zA-Z0-9]*),/g,
    replacement: "...$1,",
    description: "Fix object spread syntax",
  },

  // Fix broken JSX closing tags
  {
    pattern: /<\/([a-zA-Z][a-zA-Z0-9]*)\s+>/g,
    replacement: "</$1>",
    description: "Fix JSX closing tags with spaces",
  },

  // Fix malformed test descriptions
  {
    pattern: /it\(_'([^']+)',/g,
    replacement: "it('$1',",
    description: "Fix test descriptions with underscores",
  },

  // Fix broken expect statements
  {
    pattern: /expect\(_([a-zA-Z][a-zA-Z0-9]*)\)/g,
    replacement: "expect($1)",
    description: "Fix expect statements with underscores",
  },

  // Fix parsing errors from previous fixes
  {
    pattern: /=\s*>\s*([a-zA-Z][a-zA-Z0-9]*)\.\s*([a-zA-Z][a-zA-Z0-9]*)\s*,/g,
    replacement: "=> $1.$2 ===",
    description: "Fix arrow function body syntax",
  },

  // Fix unterminated strings
  {
    pattern: /'([^']*?)\n/g,
    replacement: (match, str) => {
      if (!match.endsWith("'")) {
        return `'${str}' +\n`;
      }
      return match;
    },
    description: "Fix unterminated string literals",
  },

  // Fix malformed comments
  {
    pattern: /\/\*([^*]*)$/gm,
    replacement: "/* $1 */",
    description: "Fix unterminated block comments",
  },
];

// Function to apply fixes to file content
function applyAdvancedFixes(content, filePath) {
  let fixedContent = content;
  let totalChanges = 0;
  const appliedFixes = [];

  ADVANCED_FIXES.forEach((fix) => {
    const beforeLength = fixedContent.length;

    if (typeof fix.replacement === "function") {
      const matches = Array.from(fixedContent.matchAll(fix.pattern));
      matches.forEach((match) => {
        const newValue = fix.replacement(match[0], ...match.slice(1));
        fixedContent = fixedContent.replace(match[0], newValue);
      });
    } else {
      fixedContent = fixedContent.replace(fix.pattern, fix.replacement);
    }

    const afterLength = fixedContent.length;
    if (beforeLength !== afterLength) {
      const changeCount = (content.match(fix.pattern) || []).length;
      if (changeCount > 0) {
        appliedFixes.push(`  ✓ ${fix.description}: ${changeCount} fixes`);
        totalChanges += changeCount;
      }
    }
  });

  // Additional file-specific fixes
  if (filePath.includes("BSM_COMPREHENSIVE_VALIDATION_FRAMEWORK.test.tsx")) {
    // Fix specific issue at line 100
    fixedContent = fixedContent.replace(
      /\.filter\(cat = > cat\.status , _category\)/g,
      ".filter(cat => cat.status === 'IMPLEMENTED').reduce((total, category)",
    );

    // Fix line 103 pattern
    fixedContent = fixedContent.replace(
      /Math\.floor\(_category\.scenarios\.length \* 0\.75\), _0\)/g,
      "Math.floor(category.scenarios.length * 0.75), 0)",
    );
  }

  if (filePath.includes("authentication.test.ts")) {
    // Fix unterminated string at line 233
    fixedContent = fixedContent.replace(
      /expect\(screen\.getByText\('([^']+)$/gm,
      "expect(screen.getByText('$1'))",
    );
  }

  // Fix common test file patterns
  if (filePath.endsWith(".test.ts") || filePath.endsWith(".test.tsx")) {
    // Fix userEvent patterns
    fixedContent = fixedContent.replace(
      /const _user = userEvent\.setup\(\)/g,
      "const user = userEvent.setup()",
    );

    // Fix render patterns
    fixedContent = fixedContent.replace(/render as _render/g, "render");
    fixedContent = fixedContent.replace(/_render\(/g, "render(");

    // Fix screen patterns
    fixedContent = fixedContent.replace(/screen as _screen/g, "screen");
    fixedContent = fixedContent.replace(/_screen\./g, "screen.");

    // Fix waitFor patterns
    fixedContent = fixedContent.replace(/waitFor as _waitFor/g, "waitFor");
    fixedContent = fixedContent.replace(/_waitFor\(/g, "waitFor(");
  }

  return {
    content: fixedContent,
    changes: totalChanges,
    appliedFixes,
  };
}

// Process a single file
function processFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, "utf8");
    const result = applyAdvancedFixes(content, filePath);

    if (result.changes > 0) {
      fs.writeFileSync(filePath, result.content);
      console.log(
        `✅ Fixed ${path.basename(filePath)}: ${result.changes} changes`,
      );
      result.appliedFixes.forEach((fix) => console.log(fix));
      return result.changes;
    } else {
      return 0;
    }
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return 0;
  }
}

// Find all TypeScript files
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
  console.log("🔧 Advanced Parsing Error Fix Script\n");
  console.log(
    "Targeting complex syntax issues that previous scripts missed...\n",
  );

  const srcDir = path.join(process.cwd(), "src");

  if (!fs.existsSync(srcDir)) {
    console.error("❌ Source directory not found:", srcDir);
    process.exit(1);
  }

  const tsFiles = findTypeScriptFiles(srcDir);
  console.log(`📁 Found ${tsFiles.length} TypeScript files\n`);

  let totalChanges = 0;
  let filesFixed = 0;

  // Process files with known parsing errors first
  const priorityFiles = [
    "BSM_COMPREHENSIVE_VALIDATION_FRAMEWORK.test.tsx",
    "authentication.test.ts",
    "appointment-management-comprehensive.test.tsx",
    "client-management-comprehensive.test.tsx",
    "settings-integration.test.ts",
    "cultural-compliance.types.ts",
    "supabase/client.ts",
    "supabase/server.ts",
  ];

  console.log("🎯 Processing priority files with known errors...\n");

  tsFiles.forEach((filePath) => {
    const fileName = path.basename(filePath);
    if (priorityFiles.some((pf) => filePath.includes(pf))) {
      console.log(`Processing: ${fileName}`);
      const changes = processFile(filePath);
      if (changes > 0) {
        totalChanges += changes;
        filesFixed++;
      }
    }
  });

  console.log("\n📋 Processing remaining files...\n");

  tsFiles.forEach((filePath) => {
    const fileName = path.basename(filePath);
    if (!priorityFiles.some((pf) => filePath.includes(pf))) {
      const changes = processFile(filePath);
      if (changes > 0) {
        console.log(`Fixed: ${fileName} (${changes} changes)`);
        totalChanges += changes;
        filesFixed++;
      }
    }
  });

  console.log("\n📊 Summary:");
  console.log(`Files scanned: ${tsFiles.length}`);
  console.log(`Files fixed: ${filesFixed}`);
  console.log(`Total fixes applied: ${totalChanges}`);

  if (totalChanges > 0) {
    console.log("\n✅ Advanced parsing fixes complete!");
    console.log("🔍 Run `pnpm run lint` to verify remaining issues");
  } else {
    console.log("\n⚪ No additional parsing errors found");
  }
}

if (require.main === module) {
  main();
}

module.exports = { applyAdvancedFixes, processFile };

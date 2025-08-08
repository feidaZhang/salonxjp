#!/usr/bin/env node

/**
 * Fix Parsing Errors Introduced by Comprehensive ESLint Fix
 * Addresses specific syntax errors from the previous automated fix
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

// Get list of files with parsing errors
function getFilesWithParsingErrors() {
  try {
    const lintOutput = execSync("pnpm run lint", {
      encoding: "utf-8",
      stdio: "pipe",
    });
    return [];
  } catch (error) {
    const output = error.stdout + error.stderr;
    const errorLines = output
      .split("\n")
      .filter((line) => line.includes("Parsing error:"));

    const files = new Set();
    errorLines.forEach((line) => {
      const match = line.match(/^\.\/(.+?):/);
      if (match) {
        files.add(match[1]);
      }
    });

    return Array.from(files);
  }
}

// Specific fix patterns for parsing errors
const PARSING_ERROR_FIXES = [
  // Fix malformed function calls like describe(_'text', _() =>
  {
    pattern: /describe\(_'([^']+)',\s*_\(\)/g,
    replacement: "describe('$1', () =>",
  },
  // Fix malformed it calls like it(_'text', _() =>
  {
    pattern: /it\(_'([^']+)',\s*_\(\)/g,
    replacement: "it('$1', () =>",
  },
  // Fix malformed test calls
  {
    pattern: /test\(_'([^']+)',\s*_\(\)/g,
    replacement: "test('$1', () =>",
  },
  // Fix malformed const assignments like const _var = 'value'
  {
    pattern: /const\s+(_\w+)\s*=\s*'([^']+)'/g,
    replacement: "const $1 = '$2'",
  },
  // Fix malformed function parameters with trailing underscore
  {
    pattern: /\(\s*([^)]+)_\s*\)/g,
    replacement: "($1)",
  },
  // Fix malformed expect calls like expect(_variable)
  {
    pattern: /expect\(_(\w+)\)/g,
    replacement: "expect($1)",
  },
  // Fix string concatenation issues
  {
    pattern: /'([^']+)'_/g,
    replacement: "'$1'",
  },
  // Fix broken async function declarations
  {
    pattern: /_async\s*\(\)/g,
    replacement: "async ()",
  },
  // Fix malformed arrow functions
  {
    pattern: /\(\s*_\s*\)\s*=>/g,
    replacement: "() =>",
  },
  // Fix broken object property access
  {
    pattern: /\.([a-zA-Z_]\w*)_/g,
    replacement: ".$1",
  },
  // Fix broken template literals
  {
    pattern: /`([^`]+)_`/g,
    replacement: "`$1`",
  },
];

function fixParsingErrors(content) {
  let fixedContent = content;
  let fixesApplied = 0;

  PARSING_ERROR_FIXES.forEach(({ pattern, replacement }) => {
    const matches = fixedContent.match(pattern);
    if (matches) {
      fixesApplied += matches.length;
      fixedContent = fixedContent.replace(pattern, replacement);
    }
  });

  // Additional manual fixes for complex patterns

  // Fix describe block syntax errors
  fixedContent = fixedContent.replace(
    /describe\(\s*_?['"`]([^'"`]+)['"`],?\s*_?\(\s*\)\s*=>\s*{/g,
    "describe('$1', () => {",
  );

  // Fix test block syntax errors
  fixedContent = fixedContent.replace(
    /(?:it|test)\(\s*_?['"`]([^'"`]+)['"`],?\s*_?async\s*\(\s*\)\s*=>/g,
    "it('$1', async () =>",
  );

  // Fix beforeEach/afterEach patterns
  fixedContent = fixedContent.replace(
    /(beforeEach|afterEach)\(\s*_?\(\s*\)\s*=>/g,
    "$1(() =>",
  );

  // Fix const declarations with trailing underscores
  fixedContent = fixedContent.replace(
    /const\s+(_\w+)\s*=\s*([^;]+)_([;\n])/g,
    "const $1 = $2$3",
  );

  return { content: fixedContent, fixesApplied };
}

async function main() {
  console.log("🔧 Fixing parsing errors from comprehensive ESLint fixes...\n");

  const filesWithErrors = getFilesWithParsingErrors();
  console.log(`Found ${filesWithErrors.length} files with parsing errors:\n`);

  let totalFixesApplied = 0;
  const fixedFiles = [];

  for (const filePath of filesWithErrors) {
    const fullPath = path.join(process.cwd(), filePath);

    if (!fs.existsSync(fullPath)) {
      console.log(`❌ File not found: ${filePath}`);
      continue;
    }

    try {
      const originalContent = fs.readFileSync(fullPath, "utf-8");
      const { content: fixedContent, fixesApplied } =
        fixParsingErrors(originalContent);

      if (fixesApplied > 0) {
        fs.writeFileSync(fullPath, fixedContent);
        console.log(`✅ ${filePath}: Applied ${fixesApplied} parsing fixes`);
        fixedFiles.push(filePath);
        totalFixesApplied += fixesApplied;
      } else {
        console.log(`⚪ ${filePath}: No parsing fixes needed`);
      }
    } catch (error) {
      console.log(`❌ Error fixing ${filePath}:`, error.message);
    }
  }

  console.log(`\n📊 Parsing Error Fix Summary:`);
  console.log(`- Files processed: ${filesWithErrors.length}`);
  console.log(`- Files fixed: ${fixedFiles.length}`);
  console.log(`- Total parsing fixes applied: ${totalFixesApplied}`);

  if (fixedFiles.length > 0) {
    console.log(`\n🔍 Running lint check to verify fixes...`);
    try {
      const lintOutput = execSync("pnpm run lint 2>&1 | head -20", {
        encoding: "utf-8",
      });
      console.log("\nLint output after fixes:");
      console.log(lintOutput);
    } catch (error) {
      console.log("❌ Still have some parsing errors, may need manual review");
    }
  }

  console.log("\n✨ Parsing error fix completed!");
}

if (require.main === module) {
  main().catch(console.error);
}

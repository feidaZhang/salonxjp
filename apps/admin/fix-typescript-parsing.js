#!/usr/bin/env node

/**
 * Fix TypeScript Parsing Errors Script
 *
 * Fixes malformed patterns introduced by the comprehensive ESLint script:
 * 1. _['string'] → ['string']
 * 2. _['item1', _'item2'] → ['item1', 'item2']
 * 3. describe(_'text', _() → describe('text', ()
 * 4. it(_'text', _() → it('text', ()
 * 5. const _var = func(_) → const var = func()
 * 6. _screen.getBy → screen.getBy
 * 7. _waitFor → waitFor
 * 8. Other malformed underscore patterns
 */

const fs = require("fs");
const path = require("path");

// Patterns to fix
const PARSING_ERROR_FIXES = [
  // Fix malformed array literals
  {
    pattern: /_\[/g,
    replacement: "[",
    description: "Fix malformed array literals: _[ → [",
  },

  // Fix string elements in arrays with underscore prefixes
  {
    pattern: /, _'/g,
    replacement: ", '",
    description: "Fix array string elements: , _' → , '",
  },

  // Fix describe function calls
  {
    pattern: /describe\(_'/g,
    replacement: "describe('",
    description: "Fix describe calls: describe(_' → describe('",
  },

  // Fix it function calls
  {
    pattern: /it\(_'/g,
    replacement: "it('",
    description: "Fix it calls: it(_' → it('",
  },

  // Fix malformed arrow functions
  {
    pattern: /, _\(\) =>/g,
    replacement: ", () =>",
    description: "Fix arrow functions: , _() => → , () =>",
  },

  // Fix userEvent setup calls
  {
    pattern: /userEvent\.setup\(_\)/g,
    replacement: "userEvent.setup()",
    description: "Fix userEvent setup: setup(_) → setup()",
  },

  // Fix screen references
  {
    pattern: /_screen\./g,
    replacement: "screen.",
    description: "Fix screen references: _screen. → screen.",
  },

  // Fix waitFor references
  {
    pattern: /_waitFor\(/g,
    replacement: "waitFor(",
    description: "Fix waitFor calls: _waitFor( → waitFor(",
  },

  // Fix render references
  {
    pattern: /_render\(/g,
    replacement: "render(",
    description: "Fix render calls: _render( → render(",
  },

  // Fix fireEvent references
  {
    pattern: /_fireEvent\./g,
    replacement: "fireEvent.",
    description: "Fix fireEvent calls: _fireEvent. → fireEvent.",
  },

  // Fix expect with underscore screen
  {
    pattern: /expect\(_screen\./g,
    replacement: "expect(screen.",
    description: "Fix expect screen: expect(_screen. → expect(screen.",
  },

  // Fix malformed function parameters
  {
    pattern: /\(\(_\)/g,
    replacement: "()",
    description: "Fix empty parameters: ((_) → ()",
  },

  // Fix malformed variable assignments in array functions
  {
    pattern: /\.forEach\(_([a-zA-Z]+) =>/g,
    replacement: ".forEach($1 =>",
    description: "Fix forEach parameters: .forEach(_item => → .forEach(item =>",
  },

  // Fix malformed filter parameters
  {
    pattern: /\.filter\(_([a-zA-Z]+) =>/g,
    replacement: ".filter($1 =>",
    description: "Fix filter parameters: .filter(_item => → .filter(item =>",
  },

  // Fix malformed map parameters
  {
    pattern: /\.map\(_([a-zA-Z]+) =>/g,
    replacement: ".map($1 =>",
    description: "Fix map parameters: .map(_item => → .map(item =>",
  },

  // Additional patterns found in remaining errors

  // Fix Date constructor with underscore string
  {
    pattern: /new Date\(_'/g,
    replacement: "new Date('",
    description: "Fix Date constructor: new Date(_' → new Date('",
  },

  // Fix function calls with underscore strings
  {
    pattern: /\(\(_'([^']*)'[^)]*\)/g,
    replacement: "(('$1'))",
    description: "Fix function calls with underscore strings",
  },

  // Fix string literals with underscores inside function calls
  {
    pattern: /_'([^']*)'([^,)\]]*)/g,
    replacement: "'$1'$2",
    description: "Fix underscore string literals: _'text' → 'text'",
  },

  // Fix malformed catch block parameters
  {
    pattern: /} catch \(_([a-zA-Z]+)\) \{/g,
    replacement: "} catch ($1) {",
    description: "Fix catch parameters: catch (_error) → catch (error)",
  },

  // Fix malformed await expressions
  {
    pattern: /await _([a-zA-Z][a-zA-Z0-9]*)\(/g,
    replacement: "await $1(",
    description: "Fix await calls: await _func( → await func(",
  },

  // Fix malformed object property access
  {
    pattern: /\._([a-zA-Z][a-zA-Z0-9]*)\(/g,
    replacement: ".$1(",
    description: "Fix object method calls: ._method( → .method(",
  },

  // Fix malformed reduce parameters
  {
    pattern: /\.reduce\(_([a-zA-Z]+) =>/g,
    replacement: ".reduce($1 =>",
    description: "Fix reduce parameters: .reduce(_acc => → .reduce(acc =>",
  },

  // Fix malformed some/every parameters
  {
    pattern: /\.some\(_([a-zA-Z]+) =>/g,
    replacement: ".some($1 =>",
    description: "Fix some parameters: .some(_item => → .some(item =>",
  },

  {
    pattern: /\.every\(_([a-zA-Z]+) =>/g,
    replacement: ".every($1 =>",
    description: "Fix every parameters: .every(_item => → .every(item =>",
  },
];

// Function to apply fixes to file content
function fixParsingErrors(content) {
  let fixedContent = content;
  let totalChanges = 0;

  PARSING_ERROR_FIXES.forEach((fix) => {
    const beforeLength = fixedContent.length;
    fixedContent = fixedContent.replace(fix.pattern, fix.replacement);
    const afterLength = fixedContent.length;

    if (beforeLength !== afterLength) {
      const changes = (content.match(fix.pattern) || []).length;
      if (changes > 0) {
        console.log(`  ✓ ${fix.description}: ${changes} changes`);
        totalChanges += changes;
      }
    }
  });

  return { content: fixedContent, changes: totalChanges };
}

// Function to process a single file
function processFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, "utf8");
    const result = fixParsingErrors(content);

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

// Function to find all test files
function findTestFiles(dir) {
  const files = [];

  function scan(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);

      if (entry.isDirectory() && !entry.name.startsWith(".")) {
        scan(fullPath);
      } else if (
        entry.isFile() &&
        (entry.name.endsWith(".test.ts") || entry.name.endsWith(".test.tsx"))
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
  console.log("🔧 Starting TypeScript Parsing Error Fix Script...\n");

  const testDir = path.join(process.cwd(), "src/__tests__");

  if (!fs.existsSync(testDir)) {
    console.error("❌ Test directory not found:", testDir);
    process.exit(1);
  }

  const testFiles = findTestFiles(testDir);
  console.log(`📁 Found ${testFiles.length} test files\n`);

  let totalChanges = 0;
  let processedFiles = 0;

  testFiles.forEach((filePath) => {
    const changes = processFile(filePath);
    totalChanges += changes;
    if (changes > 0) processedFiles++;
  });

  console.log("\n📊 Summary:");
  console.log(`Files processed: ${testFiles.length}`);
  console.log(`Files modified: ${processedFiles}`);
  console.log(`Total changes: ${totalChanges}`);

  if (totalChanges > 0) {
    console.log("\n✅ TypeScript parsing error fixes complete!");
    console.log("🔍 Run `pnpm run lint` to verify fixes");
  } else {
    console.log("\n⚪ No parsing errors found to fix");
  }
}

if (require.main === module) {
  main();
}

module.exports = { fixParsingErrors, processFile };

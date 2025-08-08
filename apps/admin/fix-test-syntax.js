#!/usr/bin/env node

const fs = require('fs');
const { execSync } = require('child_process');

// Get files with parsing errors
function getTestFilesWithErrors() {
  try {
    execSync('pnpm run lint', { stdio: 'pipe' });
    return [];
  } catch (error) {
    const output = error.stdout + error.stderr;
    const files = new Set();
    output.split('\n').forEach(line => {
      const match = line.match(/^\.\/(.+\.test\.tsx?):/);
      if (match) files.add(match[1]);
    });
    return Array.from(files);
  }
}

function fixTestSyntax(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf-8');
    let fixesApplied = 0;
    
    // Fix patterns that cause parsing errors
    const fixes = [
      [/describe\(_['"`]([^'"`]+)['"`],?\s*_\(\)\s*=>/g, "describe('$1', () =>"],
      [/(it|test)\(_['"`]([^'"`]+)['"`],?\s*_\(\)\s*=>/g, "$1('$2', () =>"],
      [/(it|test)\(_['"`]([^'"`]+)['"`],?\s*_async\s*\(\)\s*=>/g, "$1('$2', async () =>"],
      [/(beforeEach|afterEach)\(_\(\)\s*=>/g, "$1(() =>"],
      [/expect\(_([^)]+)\)/g, "expect($1)"],
      [/(\w+)\(_([^)]*)\)/g, "$1($2)"],
      [/'([^']*)'_/g, "'$1'"],
      [/"([^"]*)"_/g, '"$1"']
    ];
    
    fixes.forEach(([pattern, replacement]) => {
      const matches = content.match(pattern);
      if (matches) {
        fixesApplied += matches.length;
        content = content.replace(pattern, replacement);
      }
    });
    
    if (fixesApplied > 0) {
      fs.writeFileSync(filePath, content);
      console.log(`✅ ${filePath}: Applied ${fixesApplied} syntax fixes`);
    }
    return fixesApplied;
  } catch (error) {
    console.error(`❌ Error fixing ${filePath}:`, error.message);
    return 0;
  }
}

console.log('🔧 Fixing test file syntax errors...\n');

const testFiles = getTestFilesWithErrors();
console.log(`Found ${testFiles.length} test files with parsing errors\n`);

let totalFixes = 0;
testFiles.forEach(filePath => {
  totalFixes += fixTestSyntax(filePath);
});

console.log(`\n📊 Applied ${totalFixes} total syntax fixes`);
EOF < /dev/null
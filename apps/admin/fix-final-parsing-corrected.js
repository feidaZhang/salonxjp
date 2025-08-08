#!/usr/bin/env node

/**
 * Final Parsing Error Resolution - Phase 2B (Corrected)
 * 
 * Fixes remaining unterminated strings and parsing issues
 * from aggressive previous fixes
 */

const fs = require('fs');
const path = require('path');

// Patterns to fix final parsing errors
const FINAL_PARSING_FIXES = [
  // Fix unterminated strings from previous fixes
  {
    pattern: /(['""])([^'""]*)\\+\\s*\\n(?!\\s*\\1)/gm,
    replacement: '$1$2$1',
    description: 'Fix unterminated strings split across lines'
  },
  
  // Fix strings that end with ' +
  {
    pattern: /'([^']*?)'\\s*\\+\\s*$/gm,
    replacement: "'$1'",
    description: 'Remove trailing + from strings'
  },
  
  // Fix strings that start with lone '
  {
    pattern: /^\\s*'\\s*$/gm,
    replacement: '',
    description: 'Remove lone quote lines'
  },
  
  // Fix malformed template literals
  {
    pattern: /\\$\\{([^}]*)\\}'\\s*\\+\\s*'/g,
    replacement: '${$1}',
    description: 'Fix broken template literals'
  },
  
  // Fix unterminated block comments
  {
    pattern: /\\/\\*([^*]*)$/gm,
    replacement: '/* $1 */',
    description: 'Close unterminated block comments'
  },
  
  // Fix malformed object properties from fixes
  {
    pattern: /,\\s*([a-zA-Z_][a-zA-Z0-9_]*)\\s*:\\s*'([^']*?)'\\s*\\+\\s*'/g,
    replacement: ', $1: \\'$2\\'',
    description: 'Fix object properties with split strings'
  },
  
  // Fix JSX attribute strings
  {
    pattern: /(\\w+)=\"([^\"]*?)\"\\s*\\+\\s*\"/g,
    replacement: '$1=\"$2\"',
    description: 'Fix JSX attribute strings'
  },
  
  // Fix console.log statements with broken strings
  {
    pattern: /console\\.log\\('([^']*?)'\\s*\\+\\s*'\\)/g,
    replacement: 'console.log(\\'$1\\')',
    description: 'Fix console.log with broken strings'
  },
  
  // Fix expect statements with broken strings
  {
    pattern: /expect\\(([^)]*)\\)\\.toContain\\('([^']*?)'\\s*\\+\\s*'\\)/g,
    replacement: 'expect($1).toContain(\\'$2\\')',
    description: 'Fix expect statements with broken strings'
  },
  
  // Fix import statements with broken paths
  {
    pattern: /from\\s+['\"]([^'\"]*?)['\"]?\\s*\\+\\s*$/gm,
    replacement: 'from \\'$1\\'',
    description: 'Fix import statement paths'
  },
  
  // Fix array elements with trailing commas and strings
  {
    pattern: /,\\s*'([^']*?)'\\s*\\+\\s*',/g,
    replacement: ', \\'$1\\',',
    description: 'Fix array elements with broken strings'
  },
  
  // Fix test descriptions
  {
    pattern: /(it|describe|test)\\('([^']*?)'\\s*\\+\\s*',/g,
    replacement: '$1(\\'$2\\',',
    description: 'Fix test descriptions'
  },
  
  // Fix Japanese strings that got broken
  {
    pattern: /'([^']*[ぁ-んァ-ヶー一-龯][^']*?)'\\s*\\+\\s*'/g,
    replacement: '\\'$1\\'',
    description: 'Fix broken Japanese strings'
  },
  
  // Remove empty string concatenations
  {
    pattern: /\\+\\s*''\\s*/g,
    replacement: '',
    description: 'Remove empty string concatenations'
  },
  
  // Fix multiline strings that should be template literals
  {
    pattern: /'([^']*?)\\\\n'\\s*\\+\\s*'/g,
    replacement: '`$1\\\\n',
    description: 'Convert to template literals where appropriate'
  }
];

// Function to detect and fix unterminated strings more aggressively
function fixUnterminatedStrings(content) {
  let fixed = content;
  
  // Find lines that look like they have unterminated strings
  const lines = fixed.split('\\n');
  const fixedLines = [];
  
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    
    // Count quotes in the line
    const singleQuotes = (line.match(/'/g) || []).length;
    const doubleQuotes = (line.match(/"/g) || []).length;
    const backticks = (line.match(/`/g) || []).length;
    
    // Check for odd number of quotes (likely unterminated)
    // Skip lines with escaped quotes
    const hasEscapedSingle = line.includes("\\'");
    const hasEscapedDouble = line.includes('\\"');
    
    if (singleQuotes % 2 !== 0 && !hasEscapedSingle) {
      // Try to fix by adding closing quote
      if (line.endsWith(' +')) {
        line = line.replace(/ \\+$/, '\\'');
      } else if (!line.endsWith('\\'')) {
        line += '\\'';
      }
    }
    
    if (doubleQuotes % 2 !== 0 && !hasEscapedDouble) {
      if (line.endsWith(' +')) {
        line = line.replace(/ \\+$/, '"');
      } else if (!line.endsWith('"')) {
        line += '"';
      }
    }
    
    fixedLines.push(line);
  }
  
  return fixedLines.join('\\n');
}

// Apply fixes to content
function applyFinalFixes(content, filePath) {
  let fixedContent = content;
  let totalChanges = 0;
  const appliedFixes = [];
  
  // First pass: apply pattern fixes
  FINAL_PARSING_FIXES.forEach(fix => {
    const before = fixedContent;
    fixedContent = fixedContent.replace(fix.pattern, fix.replacement);
    
    if (before !== fixedContent) {
      const matches = (before.match(fix.pattern) || []).length;
      if (matches > 0) {
        appliedFixes.push(`  ✓ ${fix.description}: ${matches} fixes`);
        totalChanges += matches;
      }
    }
  });
  
  // Second pass: aggressive unterminated string fixing
  const beforeAggressive = fixedContent;
  fixedContent = fixUnterminatedStrings(fixedContent);
  if (beforeAggressive !== fixedContent) {
    appliedFixes.push('  ✓ Aggressive unterminated string fixes applied');
    totalChanges++;
  }
  
  // Special fixes for specific file patterns
  if (filePath.includes('.test.')) {
    // Fix test-specific patterns
    fixedContent = fixedContent.replace(/expect\\([^)]+\\)\\.toBe\\([^)]*\\+\\s*$/gm, (match) => {
      return match.replace(/\\+\\s*$/, ')');
    });
  }
  
  if (filePath.includes('japanese') || filePath.includes('cultural')) {
    // Extra careful with Japanese strings
    fixedContent = fixedContent.replace(/(['\"])([^'\"]*[ぁ-んァ-ヶー一-龯][^'\"]*)\\1\\s*\\+\\s*\\1/g, '$1$2$1');
  }
  
  return {
    content: fixedContent,
    changes: totalChanges,
    appliedFixes
  };
}

// Process file
function processFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const result = applyFinalFixes(content, filePath);
    
    if (result.changes > 0) {
      fs.writeFileSync(filePath, result.content);
      console.log(`✅ Fixed ${path.basename(filePath)}: ${result.changes} changes`);
      result.appliedFixes.forEach(fix => console.log(fix));
      return result.changes;
    }
    
    return 0;
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return 0;
  }
}

// Find TypeScript files
function findFiles(dir) {
  const files = [];
  
  function scan(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      
      if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
        scan(fullPath);
      } else if (entry.isFile() && (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx'))) {
        files.push(fullPath);
      }
    }
  }
  
  scan(dir);
  return files;
}

// Main
function main() {
  console.log('🔧 Final Parsing Error Resolution - Phase 2B\\n');
  
  const srcDir = path.join(process.cwd(), 'src');
  
  if (!fs.existsSync(srcDir)) {
    console.error('❌ Source directory not found:', srcDir);
    process.exit(1);
  }
  
  const files = findFiles(srcDir);
  console.log(`📁 Found ${files.length} TypeScript files\\n`);
  
  let totalChanges = 0;
  let filesFixed = 0;
  
  // Process files with known parsing errors first
  const priorityPatterns = [
    '.test.ts', '.test.tsx',
    'cultural', 'japanese', 'compliance',
    'settings', 'client', 'appointment'
  ];
  
  console.log('🎯 Processing priority files...\\n');
  
  files.forEach(filePath => {
    if (priorityPatterns.some(pattern => filePath.includes(pattern))) {
      const changes = processFile(filePath);
      if (changes > 0) {
        totalChanges += changes;
        filesFixed++;
      }
    }
  });
  
  console.log('\\n📋 Processing remaining files...\\n');
  
  files.forEach(filePath => {
    if (!priorityPatterns.some(pattern => filePath.includes(pattern))) {
      const changes = processFile(filePath);
      if (changes > 0) {
        totalChanges += changes;
        filesFixed++;
      }
    }
  });
  
  console.log('\\n📊 Summary:');
  console.log(`Files scanned: ${files.length}`);
  console.log(`Files fixed: ${filesFixed}`);
  console.log(`Total fixes: ${totalChanges}`);
  
  if (totalChanges > 0) {
    console.log('\\n✅ Final parsing fixes complete!');
  } else {
    console.log('\\n⚪ No parsing errors found');
  }
}

if (require.main === module) {
  main();
}

module.exports = { applyFinalFixes, processFile };
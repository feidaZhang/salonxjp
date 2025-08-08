#!/usr/bin/env node

/**
 * Structured Logging Implementation - Phase 3A
 *
 * Replaces console.log statements with proper structured logging
 * with Japanese compliance for production
 */

const fs = require("fs");
const path = require("path");

// Logging patterns to replace
const CONSOLE_LOG_PATTERNS = [
  // Replace console.log with structured logger
  {
    pattern: /console\.log\(/g,
    replacement: "logger.info(",
    description: "Replace console.log with logger.info",
  },

  // Replace console.error with structured logger
  {
    pattern: /console\.error\(/g,
    replacement: "logger.error(",
    description: "Replace console.error with logger.error",
  },

  // Replace console.warn with structured logger
  {
    pattern: /console\.warn\(/g,
    replacement: "logger.warn(",
    description: "Replace console.warn with logger.warn",
  },

  // Replace console.debug with structured logger
  {
    pattern: /console\.debug\(/g,
    replacement: "logger.debug(",
    description: "Replace console.debug with logger.debug",
  },

  // Replace console.info with structured logger
  {
    pattern: /console\.info\(/g,
    replacement: "logger.info(",
    description: "Replace console.info with logger.info",
  },
];

// Japanese error messages to preserve
const JAPANESE_ERROR_PATTERNS = [
  "申し訳ございません",
  "エラーが発生しました",
  "読み込み中",
  "処理中",
  "完了しました",
];

// Check if file should have logging replaced
function shouldReplaceLogging(filePath) {
  // Skip test files - they can use console.log
  if (filePath.includes(".test.") || filePath.includes(".spec.")) {
    return false;
  }

  // Skip migration files
  if (filePath.includes("/migrations/")) {
    return false;
  }

  // Skip scripts
  if (filePath.includes("/scripts/")) {
    return false;
  }

  return true;
}

// Add logger import if needed
function addLoggerImport(content, filePath) {
  // Check if logger is already imported
  if (
    content.includes("import { logger }") ||
    content.includes("const logger")
  ) {
    return content;
  }

  // Check if file uses console statements
  const hasConsole = CONSOLE_LOG_PATTERNS.some((pattern) =>
    content.match(pattern.pattern),
  );

  if (!hasConsole) {
    return content;
  }

  // Add import at the top of the file
  const importStatement =
    "import { logger } from '@/lib/monitoring/production-logger';\n";

  // Find the right place to add import
  const lines = content.split("\n");
  let importIndex = 0;

  // Find last import statement
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith("import ")) {
      importIndex = i + 1;
    } else if (importIndex > 0 && !lines[i].startsWith("import ")) {
      break;
    }
  }

  if (importIndex === 0) {
    // No imports found, add at the beginning
    return importStatement + content;
  } else {
    // Add after last import
    lines.splice(importIndex, 0, importStatement.trim());
    return lines.join("\n");
  }
}

// Apply logging replacements
function replaceConsoleStatements(content, filePath) {
  if (!shouldReplaceLogging(filePath)) {
    return { content, changes: 0, appliedFixes: [] };
  }

  let fixedContent = content;
  let totalChanges = 0;
  const appliedFixes = [];

  // Apply each replacement pattern
  CONSOLE_LOG_PATTERNS.forEach((pattern) => {
    const before = fixedContent;
    fixedContent = fixedContent.replace(pattern.pattern, pattern.replacement);

    if (before !== fixedContent) {
      const matches = (before.match(pattern.pattern) || []).length;
      if (matches > 0) {
        appliedFixes.push(
          `  ✓ ${pattern.description}: ${matches} replacements`,
        );
        totalChanges += matches;
      }
    }
  });

  // Add logger import if we made changes
  if (totalChanges > 0) {
    fixedContent = addLoggerImport(fixedContent, filePath);
  }

  return {
    content: fixedContent,
    changes: totalChanges,
    appliedFixes,
  };
}

// Process file
function processFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, "utf8");
    const result = replaceConsoleStatements(content, filePath);

    if (result.changes > 0) {
      fs.writeFileSync(filePath, result.content);
      console.log(
        `✅ Fixed ${path.basename(filePath)}: ${result.changes} console statements replaced`,
      );
      result.appliedFixes.forEach((fix) => console.log(fix));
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

// Main
function main() {
  console.log("🔧 Structured Logging Implementation - Phase 3A\n");

  const srcDir = path.join(process.cwd(), "src");

  if (!fs.existsSync(srcDir)) {
    console.error("❌ Source directory not found:", srcDir);
    process.exit(1);
  }

  const files = findFiles(srcDir);
  console.log(`📁 Found ${files.length} TypeScript files\n`);

  let totalChanges = 0;
  let filesFixed = 0;

  // Process non-test files only
  const productionFiles = files.filter(
    (f) => !f.includes(".test.") && !f.includes(".spec."),
  );
  console.log(`📦 Processing ${productionFiles.length} production files...\n`);

  productionFiles.forEach((filePath) => {
    const changes = processFile(filePath);
    if (changes > 0) {
      totalChanges += changes;
      filesFixed++;
    }
  });

  console.log("\n📊 Summary:");
  console.log(`Files scanned: ${productionFiles.length}`);
  console.log(`Files fixed: ${filesFixed}`);
  console.log(`Total console statements replaced: ${totalChanges}`);

  if (totalChanges > 0) {
    console.log("\n✅ Structured logging implementation complete!");
    console.log(
      "💡 Remember to ensure @/lib/monitoring/production-logger exists",
    );
  } else {
    console.log("\n⚪ No console statements found in production code");
  }
}

if (require.main === module) {
  main();
}

module.exports = { replaceConsoleStatements, processFile };

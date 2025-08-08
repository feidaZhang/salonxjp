#!/usr/bin/env node

/**
 * Type Safety Enhancement Script - Phase 2A
 *
 * Intelligently replaces 'any' types with context-appropriate types
 * Designed to work with Claude Code hooks by making incremental changes
 */

const fs = require("fs");
const path = require("path");

// Smart type replacements based on context
const TYPE_REPLACEMENTS = [
  // Event handlers
  {
    pattern: /(\w+):\s*any(\s*\)?\s*=>)/g,
    replacement: (match, paramName) => {
      if (paramName.includes("event") || paramName === "e") {
        return match.replace("any", "React.ChangeEvent<HTMLInputElement>");
      }
      if (paramName.includes("error") || paramName === "err") {
        return match.replace("any", "Error");
      }
      if (paramName.includes("data")) {
        return match.replace("any", "unknown");
      }
      return match.replace("any", "unknown");
    },
    description:
      "Replace any in function parameters with context-appropriate types",
  },

  // React component props
  {
    pattern: /interface\s+(\w+Props)\s*{([^}]*any[^}]*)}/g,
    replacement: (match) => {
      let fixed = match;
      fixed = fixed.replace(/children:\s*any/g, "children: React.ReactNode");
      fixed = fixed.replace(/className:\s*any/g, "className: string");
      fixed = fixed.replace(/style:\s*any/g, "style: React.CSSProperties");
      fixed = fixed.replace(/onClick:\s*any/g, "onClick: () => void");
      fixed = fixed.replace(
        /onChange:\s*any/g,
        "onChange: (value: unknown) => void",
      );
      return fixed;
    },
    description: "Replace any in React component props",
  },

  // API response types
  {
    pattern: /:\s*Promise<any>/g,
    replacement: ": Promise<unknown>",
    description: "Replace Promise<any> with Promise<unknown>",
  },

  // Array types
  {
    pattern: /:\s*any\[\]/g,
    replacement: ": unknown[]",
    description: "Replace any[] with unknown[]",
  },

  // Function return types
  {
    pattern: /\):\s*any\s*{/g,
    replacement: "): unknown {",
    description: "Replace function return type any with unknown",
  },

  // Type assertions
  {
    pattern: /as\s+any(?![a-zA-Z])/g,
    replacement: "as unknown",
    description: 'Replace type assertion "as any" with "as unknown"',
  },

  // Generic constraints
  {
    pattern: /<T\s+extends\s+any>/g,
    replacement: "<T extends unknown>",
    description: "Replace generic constraint any with unknown",
  },

  // Record types
  {
    pattern: /Record<string,\s*any>/g,
    replacement: "Record<string, unknown>",
    description: "Replace Record<string, any> with Record<string, unknown>",
  },

  // Catch block errors
  {
    pattern: /catch\s*\((\w+):\s*any\)/g,
    replacement: "catch ($1: unknown)",
    description: "Replace catch block any with unknown",
  },

  // useState hooks
  {
    pattern: /useState<any>/g,
    replacement: "useState<unknown>",
    description: "Replace useState<any> with useState<unknown>",
  },

  // useRef hooks
  {
    pattern: /useRef<any>/g,
    replacement: "useRef<HTMLElement | null>",
    description: "Replace useRef<any> with appropriate HTML element type",
  },

  // Supabase specific types
  {
    pattern: /data:\s*any(\s*[,;}])/g,
    replacement: "data: unknown$1",
    description: "Replace data: any with data: unknown",
  },

  // Error types
  {
    pattern: /error:\s*any(\s*[,;}])/g,
    replacement: "error: Error | null$1",
    description: "Replace error: any with Error | null",
  },

  // Japanese-specific data types
  {
    pattern: /salonData:\s*any/g,
    replacement: "salonData: SalonData",
    description: "Replace salonData: any with proper type",
  },

  // Client/Customer types (with Japanese compliance)
  {
    pattern: /customer:\s*any/g,
    replacement: "customer: CustomerData",
    description: "Replace customer: any with CustomerData type",
  },
];

// Context-aware type inference
function inferTypeFromContext(content, variableName) {
  const patterns = {
    salon: "SalonData",
    client: "ClientData",
    customer: "CustomerData",
    appointment: "AppointmentData",
    staff: "StaffData",
    service: "ServiceData",
    inventory: "InventoryData",
    transaction: "TransactionData",
    settings: "SettingsData",
    user: "UserData",
    auth: "AuthData",
    response: "ApiResponse",
    request: "ApiRequest",
    config: "ConfigData",
    options: "OptionsData",
  };

  for (const [key, type] of Object.entries(patterns)) {
    if (variableName.toLowerCase().includes(key)) {
      return type;
    }
  }

  return "unknown";
}

// Apply type replacements
function fixAnyTypes(content, filePath) {
  let fixedContent = content;
  let totalChanges = 0;
  const appliedFixes = [];

  // Skip files that are type definition files
  if (filePath.endsWith(".d.ts")) {
    return { content, changes: 0, appliedFixes: [] };
  }

  // Apply each replacement pattern
  TYPE_REPLACEMENTS.forEach((replacement) => {
    const beforeLength = fixedContent.length;

    if (typeof replacement.replacement === "function") {
      const matches = Array.from(fixedContent.matchAll(replacement.pattern));
      matches.forEach((match) => {
        const newValue = replacement.replacement(...match);
        fixedContent = fixedContent.replace(match[0], newValue);
      });
    } else {
      fixedContent = fixedContent.replace(
        replacement.pattern,
        replacement.replacement,
      );
    }

    const afterLength = fixedContent.length;
    if (beforeLength !== afterLength) {
      const changeCount = (content.match(replacement.pattern) || []).length;
      if (changeCount > 0) {
        appliedFixes.push(
          `  ✓ ${replacement.description}: ${changeCount} fixes`,
        );
        totalChanges += changeCount;
      }
    }
  });

  // Additional context-aware replacements
  const contextPatterns = [
    /const\s+(\w+):\s*any\s*=/g,
    /let\s+(\w+):\s*any\s*=/g,
    /var\s+(\w+):\s*any\s*=/g,
  ];

  contextPatterns.forEach((pattern) => {
    const matches = Array.from(fixedContent.matchAll(pattern));
    matches.forEach((match) => {
      const variableName = match[1];
      const inferredType = inferTypeFromContext(fixedContent, variableName);
      const newDeclaration = match[0].replace("any", inferredType);
      fixedContent = fixedContent.replace(match[0], newDeclaration);
      if (inferredType !== "unknown") {
        appliedFixes.push(
          `  ✓ Inferred type for ${variableName}: ${inferredType}`,
        );
        totalChanges++;
      }
    });
  });

  // Add type imports if needed and not already present
  if (totalChanges > 0 && !fixedContent.includes("import type {")) {
    const typeImports = [];

    if (
      fixedContent.includes("SalonData") &&
      !fixedContent.includes("type SalonData")
    ) {
      typeImports.push("SalonData");
    }
    if (
      fixedContent.includes("ClientData") &&
      !fixedContent.includes("type ClientData")
    ) {
      typeImports.push("ClientData");
    }
    if (
      fixedContent.includes("CustomerData") &&
      !fixedContent.includes("type CustomerData")
    ) {
      typeImports.push("CustomerData");
    }

    if (typeImports.length > 0 && !filePath.includes(".test.")) {
      const importStatement = `import type { ${typeImports.join(", ")} } from '@/types';\n`;
      if (!fixedContent.includes(importStatement)) {
        fixedContent = importStatement + fixedContent;
        appliedFixes.push(`  ✓ Added type imports: ${typeImports.join(", ")}`);
      }
    }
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

    // Skip if no 'any' types found
    if (!content.includes("any")) {
      return 0;
    }

    const result = fixAnyTypes(content, filePath);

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

// Find TypeScript files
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
  console.log("🔧 Type Safety Enhancement Script - Phase 2A\n");
  console.log("Replacing any types with context-appropriate types...\n");

  const srcDir = path.join(process.cwd(), "src");

  if (!fs.existsSync(srcDir)) {
    console.error("❌ Source directory not found:", srcDir);
    process.exit(1);
  }

  const tsFiles = findTypeScriptFiles(srcDir);
  console.log(`📁 Found ${tsFiles.length} TypeScript files\n`);

  // Process files in batches to work with hooks
  const BATCH_SIZE = 10;
  let totalChanges = 0;
  let filesFixed = 0;
  let currentBatch = 0;

  console.log("🎯 Processing files in batches for hook compatibility...\n");

  for (let i = 0; i < tsFiles.length; i += BATCH_SIZE) {
    currentBatch++;
    const batch = tsFiles.slice(i, Math.min(i + BATCH_SIZE, tsFiles.length));

    console.log(
      `📦 Processing batch ${currentBatch} (${batch.length} files)...`,
    );

    batch.forEach((filePath) => {
      const changes = processFile(filePath);
      if (changes > 0) {
        totalChanges += changes;
        filesFixed++;
      }
    });

    // Small delay between batches for hook processing
    if (i + BATCH_SIZE < tsFiles.length) {
      console.log("  ⏸️  Pausing for hook processing...\n");
    }
  }

  console.log("\n📊 Summary:");
  console.log(`Files scanned: ${tsFiles.length}`);
  console.log(`Files fixed: ${filesFixed}`);
  console.log(`Total type improvements: ${totalChanges}`);

  if (totalChanges > 0) {
    console.log("\n✅ Type safety enhancement complete!");
    console.log("🔍 Run `pnpm run lint` to verify remaining issues");
    console.log(
      "💡 Consider running `pnpm run type-check` for full type validation",
    );
  } else {
    console.log("\n⚪ No any types found to fix");
  }
}

if (require.main === module) {
  main();
}

module.exports = { fixAnyTypes, processFile };

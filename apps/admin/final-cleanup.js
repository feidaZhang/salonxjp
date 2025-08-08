#!/usr/bin/env node

/**
 * Final Cleanup - Fix remaining specific TypeScript syntax issues
 */

const fs = require("fs");
const path = require("path");

// Fix specific files with remaining issues
const fixes = [
  {
    file: "src/__tests__/security/compliance.test.ts",
    fixes: [
      {
        from: /const user = await user\.setup\(\); await user\.permissions\.some/g,
        to: "permissions.some",
      },
      {
        from: /\{undefined/g,
        to: "{ undefined",
      },
    ],
  },
  {
    file: "src/__tests__/settings/settings-components.test.tsx",
    fixes: [
      {
        from: /const user = await user\.setup\(\); await user\./g,
        to: "",
      },
    ],
  },
  {
    file: "src/__tests__/staff/staff-cultural.test.tsx",
    fixes: [
      {
        from: /const user = await user\.setup\(\); await user\./g,
        to: "",
      },
    ],
  },
];

let totalFixed = 0;

fixes.forEach(({ file, fixes: fileFixes }) => {
  const filePath = path.join(process.cwd(), file);

  if (!fs.existsSync(filePath)) {
    console.log(`⚠️ File not found: ${file}`);
    return;
  }

  let content = fs.readFileSync(filePath, "utf8");
  const originalContent = content;

  fileFixes.forEach((fix, index) => {
    const before = content.length;
    content = content.replace(fix.from, fix.to);
    const after = content.length;

    if (before !== after) {
      console.log(`✅ Applied fix ${index + 1} to: ${file}`);
    }
  });

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content);
    totalFixed++;
    console.log(`💾 Updated: ${file}`);
  }
});

console.log(`\n🎯 Final cleanup complete: ${totalFixed} files updated`);
console.log("🚀 Running final TypeScript validation...");

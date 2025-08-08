#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

// Fix StaffDashboard.tsx
const staffDashboardPath = path.join(
  process.cwd(),
  "src/components/staff/StaffDashboard.tsx",
);
if (fs.existsSync(staffDashboardPath)) {
  let content = fs.readFileSync(staffDashboardPath, "utf8");

  // Fix double quote at end of type union
  content = content.replace(
    "type DashboardTab = 'overview' | 'list' | 'performance' | 'commissions' | 'schedules' | 'roles''",
    "type DashboardTab = 'overview' | 'list' | 'performance' | 'commissions' | 'schedules' | 'roles'",
  );

  // Fix malformed interface
  content = content.replace(
    "interface _StaffDashboardProps {\n  className? undefined : string\n}",
    "interface StaffDashboardProps {\n  className?: string\n}",
  );

  fs.writeFileSync(staffDashboardPath, content, "utf8");
  console.log("✅ Fixed StaffDashboard.tsx");
}

// Fix StaffLayout.tsx
const staffLayoutPath = path.join(
  process.cwd(),
  "src/components/staff/StaffLayout.tsx",
);
if (fs.existsSync(staffLayoutPath)) {
  let content = fs.readFileSync(staffLayoutPath, "utf8");

  // Fix malformed import with underscore before type
  content = content.replace(
    "import { Plus as _Plus, _Users as _Users, _ChevronRight as _ChevronRight, _Home as _Home, _type LucideIcon } from 'lucide-react'",
    "import { Plus, Users, ChevronRight, Home, type LucideIcon } from 'lucide-react'",
  );

  // Fix interface with underscore
  content = content.replace(
    "interface _StaffLayoutProps",
    "interface StaffLayoutProps",
  );

  // Update component references
  content = content.replace(/_Plus/g, "Plus");
  content = content.replace(/_Users/g, "Users");
  content = content.replace(/_ChevronRight/g, "ChevronRight");
  content = content.replace(/_Home/g, "Home");

  fs.writeFileSync(staffLayoutPath, content, "utf8");
  console.log("✅ Fixed StaffLayout.tsx");
}

// Fix any remaining issues in analytics files
const analyticsFiles = [
  "src/app/analytics/financial/page.tsx",
  "src/app/analytics/insights/page.tsx",
];

analyticsFiles.forEach((file) => {
  const filePath = path.join(process.cwd(), file);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, "utf8");
    let changed = false;

    // Fix formatCurrency function if needed
    if (
      content.includes(
        "const formatCurrency = (value: number) => {\n    style:",
      )
    ) {
      content = content.replace(
        /const formatCurrency = \(value: number\) => \{[\s\S]*?\n\}/,
        `const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
    minimumFractionDigits: 0
  }).format(value)
}`,
      );
      changed = true;
    }

    // Fix any remaining double quotes at end of lines
    const doubleQuotePattern = /''\s*$/gm;
    if (doubleQuotePattern.test(content)) {
      content = content.replace(doubleQuotePattern, "'");
      changed = true;
    }

    if (changed) {
      fs.writeFileSync(filePath, content, "utf8");
      console.log(`✅ Fixed ${file}`);
    }
  }
});

console.log("\n✨ All syntax fixes complete!");

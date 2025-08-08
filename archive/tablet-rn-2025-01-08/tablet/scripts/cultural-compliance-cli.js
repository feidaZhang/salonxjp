#!/usr/bin/env node

/**
 * SalonX Cultural Compliance CLI Tool
 *
 * Command-line interface for validating and fixing cultural compliance issues
 * Supports batch processing and automated fixes
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

// ANSI color codes
const colors = {
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  white: "\x1b[37m",
  reset: "\x1b[0m",
};

// Cultural compliance definitions
const FORBIDDEN_TERMS = [
  "customer",
  "customers",
  "client",
  "clients",
  "user",
  "users",
  "顧客",
  "こきゃく",
  "クライアント",
  "ユーザー",
];

const FORBIDDEN_CASUAL = [
  "すみません",
  "ありがとう(?!ございます)",
  "ちょっと待って",
  "Loading...",
  "Please wait",
  "Error(?! has occurred)",
];

const FORBIDDEN_NAMING = [
  "rhodey",
  "tony",
  "stark",
  "banner",
  "ultron",
  "jarvis",
  "marvel",
  "avengers",
  "iron.*man",
  "captain.*america",
];

const REPLACEMENTS = {
  customer: "お客様",
  customers: "お客様方",
  client: "お客様",
  clients: "お客様方",
  user: "お客様",
  users: "お客様方",
  顧客: "お客様",
  クライアント: "お客様",
  ユーザー: "お客様",
  すみません: "申し訳ございません",
  "Loading...": "読み込み中...",
  "Please wait": "お待ちください",
  Error: "申し訳ございません、エラーが発生しました",
};

class CulturalComplianceCLI {
  constructor() {
    this.violations = [];
    this.fixedFiles = [];
    this.stats = {
      filesScanned: 0,
      violationsFound: 0,
      violationsFixed: 0,
    };
  }

  log(message, color = "white") {
    console.log(`${colors[color]}${message}${colors.reset}`);
  }

  error(message) {
    this.log(message, "red");
  }

  success(message) {
    this.log(message, "green");
  }

  warning(message) {
    this.log(message, "yellow");
  }

  info(message) {
    this.log(message, "cyan");
  }

  /**
   * Show CLI usage information
   */
  showUsage() {
    console.log(`
${colors.cyan}SalonX Cultural Compliance CLI${colors.reset}

${colors.white}USAGE:${colors.reset}
  node cultural-compliance-cli.js <command> [options]

${colors.white}COMMANDS:${colors.reset}
  ${colors.green}scan${colors.reset}     - Scan files for cultural compliance violations
  ${colors.green}fix${colors.reset}      - Automatically fix common cultural compliance issues
  ${colors.green}validate${colors.reset} - Validate files and return exit code for CI/CD
  ${colors.green}report${colors.reset}   - Generate detailed compliance report
  ${colors.green}help${colors.reset}     - Show this help message

${colors.white}OPTIONS:${colors.reset}
  --path <path>     Target directory or file (default: src/)
  --fix-auto        Automatically fix violations without confirmation
  --format <type>   Output format: text|json|markdown (default: text)
  --output <file>   Save report to file
  --strict          Strict mode - fail on any violation
  --ignore <pattern> Ignore files matching pattern

${colors.white}EXAMPLES:${colors.reset}
  ${colors.gray}# Scan current directory${colors.reset}
  node cultural-compliance-cli.js scan

  ${colors.gray}# Fix violations in specific directory${colors.reset}
  node cultural-compliance-cli.js fix --path src/components --fix-auto

  ${colors.gray}# Generate JSON report${colors.reset}
  node cultural-compliance-cli.js report --format json --output compliance-report.json

  ${colors.gray}# Validate for CI/CD pipeline${colors.reset}
  node cultural-compliance-cli.js validate --strict
`);
  }

  /**
   * Parse command line arguments
   */
  parseArgs(args) {
    const options = {
      command: args[2] || "help",
      path: "src/",
      fixAuto: false,
      format: "text",
      output: null,
      strict: false,
      ignore: null,
    };

    for (let i = 3; i < args.length; i++) {
      switch (args[i]) {
        case "--path":
          options.path = args[++i];
          break;
        case "--fix-auto":
          options.fixAuto = true;
          break;
        case "--format":
          options.format = args[++i];
          break;
        case "--output":
          options.output = args[++i];
          break;
        case "--strict":
          options.strict = true;
          break;
        case "--ignore":
          options.ignore = args[++i];
          break;
      }
    }

    return options;
  }

  /**
   * Get all JavaScript/TypeScript files in directory
   */
  getSourceFiles(dir, ignorePattern = null) {
    const files = [];

    const scanDirectory = (currentDir) => {
      const entries = fs.readdirSync(currentDir, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);

        if (ignorePattern && new RegExp(ignorePattern).test(fullPath)) {
          continue;
        }

        if (entry.isDirectory()) {
          // Skip node_modules and other common ignore directories
          if (
            !["node_modules", ".git", "coverage", "dist", "build"].includes(
              entry.name,
            )
          ) {
            scanDirectory(fullPath);
          }
        } else if (entry.isFile() && /\.(ts|tsx|js|jsx)$/.test(entry.name)) {
          files.push(fullPath);
        }
      }
    };

    if (fs.statSync(dir).isFile()) {
      files.push(dir);
    } else {
      scanDirectory(dir);
    }

    return files;
  }

  /**
   * Scan file for cultural compliance violations
   */
  scanFile(filePath) {
    try {
      const content = fs.readFileSync(filePath, "utf8");
      const fileViolations = [];

      // Check for forbidden customer terms
      FORBIDDEN_TERMS.forEach((term) => {
        const regex = new RegExp(`\\b${term}\\b`, "gi");
        let match;
        let lineNumber = 1;
        const lines = content.split("\n");

        lines.forEach((line, index) => {
          if (regex.test(line)) {
            fileViolations.push({
              type: "terminology",
              severity: "critical",
              file: filePath,
              line: index + 1,
              column: line.search(regex) + 1,
              term: term,
              context: line.trim(),
              suggestion: `Replace '${term}' with 'お客様'`,
            });
          }
        });
      });

      // Check for casual language
      FORBIDDEN_CASUAL.forEach((pattern) => {
        const regex = new RegExp(pattern, "g");
        const lines = content.split("\n");

        lines.forEach((line, index) => {
          if (regex.test(line)) {
            fileViolations.push({
              type: "keigo",
              severity: "high",
              file: filePath,
              line: index + 1,
              column: line.search(regex) + 1,
              term: pattern,
              context: line.trim(),
              suggestion:
                "Use proper keigo (申し訳ございません, 読み込み中...)",
            });
          }
        });
      });

      // Check for unprofessional naming
      FORBIDDEN_NAMING.forEach((pattern) => {
        const regex = new RegExp(pattern, "gi");
        const lines = content.split("\n");

        lines.forEach((line, index) => {
          if (regex.test(line)) {
            fileViolations.push({
              type: "naming",
              severity: "medium",
              file: filePath,
              line: index + 1,
              column: line.search(regex) + 1,
              term: pattern,
              context: line.trim(),
              suggestion: "Use professional, business-focused naming",
            });
          }
        });
      });

      this.stats.filesScanned++;
      this.stats.violationsFound += fileViolations.length;

      return fileViolations;
    } catch (error) {
      this.error(`Error scanning ${filePath}: ${error.message}`);
      return [];
    }
  }

  /**
   * Fix violations in file
   */
  fixFile(filePath, autoFix = false) {
    try {
      let content = fs.readFileSync(filePath, "utf8");
      let modifications = 0;

      // Apply replacements
      Object.entries(REPLACEMENTS).forEach(([from, to]) => {
        const regex = new RegExp(`\\b${from}\\b`, "gi");
        const originalContent = content;
        content = content.replace(regex, to);

        if (content !== originalContent) {
          modifications++;
        }
      });

      if (modifications > 0) {
        if (autoFix) {
          fs.writeFileSync(filePath, content, "utf8");
          this.success(`✅ Fixed ${modifications} violations in ${filePath}`);
          this.fixedFiles.push(filePath);
          this.stats.violationsFixed += modifications;
        } else {
          this.info(`Found ${modifications} fixable violations in ${filePath}`);
          this.warning("Run with --fix-auto to apply fixes automatically");
        }
      }

      return modifications;
    } catch (error) {
      this.error(`Error fixing ${filePath}: ${error.message}`);
      return 0;
    }
  }

  /**
   * Generate compliance report
   */
  generateReport(violations, format = "text") {
    const summary = {
      totalFiles: this.stats.filesScanned,
      totalViolations: this.stats.violationsFound,
      criticalViolations: violations.filter((v) => v.severity === "critical")
        .length,
      highViolations: violations.filter((v) => v.severity === "high").length,
      mediumViolations: violations.filter((v) => v.severity === "medium")
        .length,
      fixedViolations: this.stats.violationsFixed,
      timestamp: new Date().toISOString(),
    };

    switch (format) {
      case "json":
        return JSON.stringify(
          {
            summary,
            violations,
            fixedFiles: this.fixedFiles,
          },
          null,
          2,
        );

      case "markdown":
        return this.generateMarkdownReport(summary, violations);

      default: // text
        return this.generateTextReport(summary, violations);
    }
  }

  /**
   * Generate text report
   */
  generateTextReport(summary, violations) {
    let report = `
🎌 SalonX Cultural Compliance Report
===================================

📊 SUMMARY
---------
Files Scanned:      ${summary.totalFiles}
Total Violations:   ${summary.totalViolations}
Critical:           ${summary.criticalViolations} (customer/client/user terms)
High:               ${summary.highViolations} (keigo violations)
Medium:             ${summary.mediumViolations} (naming issues)
Fixed:              ${summary.fixedViolations}

`;

    if (violations.length > 0) {
      report += `❌ VIOLATIONS FOUND
------------------\n`;

      violations.forEach((violation, index) => {
        const severity = violation.severity.toUpperCase();
        const icon =
          violation.severity === "critical"
            ? "🚨"
            : violation.severity === "high"
              ? "⚠️"
              : "💡";

        report += `${icon} ${severity} - ${violation.type}\n`;
        report += `   File: ${violation.file}:${violation.line}:${violation.column}\n`;
        report += `   Context: ${violation.context}\n`;
        report += `   Suggestion: ${violation.suggestion}\n\n`;
      });
    } else {
      report += `✅ NO VIOLATIONS FOUND
--------------------
All files comply with Japanese cultural standards!\n`;
    }

    report += `
🎯 COMPLIANCE STATUS
-------------------
${summary.totalViolations === 0 ? "✅ COMPLIANT" : "❌ NON-COMPLIANT"}

Generated: ${summary.timestamp}
`;

    return report;
  }

  /**
   * Generate markdown report
   */
  generateMarkdownReport(summary, violations) {
    let report = `# 🎌 SalonX Cultural Compliance Report

## 📊 Summary

| Metric | Count |
|--------|-------|
| Files Scanned | ${summary.totalFiles} |
| Total Violations | ${summary.totalViolations} |
| Critical (terminology) | ${summary.criticalViolations} |
| High (keigo) | ${summary.highViolations} |
| Medium (naming) | ${summary.mediumViolations} |
| Fixed | ${summary.fixedViolations} |

`;

    if (violations.length > 0) {
      report += `## ❌ Violations Found

| Severity | Type | File | Line | Context | Suggestion |
|----------|------|------|------|---------|------------|
`;

      violations.forEach((violation) => {
        const icon =
          violation.severity === "critical"
            ? "🚨"
            : violation.severity === "high"
              ? "⚠️"
              : "💡";

        report += `| ${icon} ${violation.severity} | ${violation.type} | \`${violation.file}\` | ${violation.line} | \`${violation.context.substring(0, 50)}...\` | ${violation.suggestion} |\n`;
      });
    } else {
      report += `## ✅ No Violations Found

All files comply with Japanese cultural standards!
`;
    }

    report += `
## 🎯 Compliance Status

**${summary.totalViolations === 0 ? "✅ COMPLIANT" : "❌ NON-COMPLIANT"}**

*Generated: ${summary.timestamp}*
`;

    return report;
  }

  /**
   * Main CLI execution
   */
  async run() {
    const options = this.parseArgs(process.argv);

    this.info("🎌 SalonX Cultural Compliance CLI");

    switch (options.command) {
      case "help":
        this.showUsage();
        break;

      case "scan":
        await this.runScan(options);
        break;

      case "fix":
        await this.runFix(options);
        break;

      case "validate":
        await this.runValidate(options);
        break;

      case "report":
        await this.runReport(options);
        break;

      default:
        this.error(`Unknown command: ${options.command}`);
        this.showUsage();
        process.exit(1);
    }
  }

  /**
   * Run scan command
   */
  async runScan(options) {
    this.info(`📁 Scanning: ${options.path}`);

    const files = this.getSourceFiles(options.path, options.ignore);
    const allViolations = [];

    files.forEach((file) => {
      const violations = this.scanFile(file);
      allViolations.push(...violations);
    });

    if (allViolations.length > 0) {
      this.warning(
        `Found ${allViolations.length} violations in ${files.length} files`,
      );

      // Group by severity
      const critical = allViolations.filter((v) => v.severity === "critical");
      const high = allViolations.filter((v) => v.severity === "high");
      const medium = allViolations.filter((v) => v.severity === "medium");

      if (critical.length > 0) {
        this.error(
          `🚨 ${critical.length} critical violations (customer/client/user terms)`,
        );
      }
      if (high.length > 0) {
        this.warning(`⚠️ ${high.length} high violations (keigo issues)`);
      }
      if (medium.length > 0) {
        this.info(`💡 ${medium.length} medium violations (naming issues)`);
      }

      const report = this.generateReport(allViolations, options.format);

      if (options.output) {
        fs.writeFileSync(options.output, report);
        this.success(`Report saved to ${options.output}`);
      } else {
        console.log(report);
      }
    } else {
      this.success("✅ No cultural compliance violations found!");
    }
  }

  /**
   * Run fix command
   */
  async runFix(options) {
    this.info(`🔧 Fixing violations in: ${options.path}`);

    const files = this.getSourceFiles(options.path, options.ignore);
    let totalFixed = 0;

    files.forEach((file) => {
      const fixed = this.fixFile(file, options.fixAuto);
      totalFixed += fixed;
    });

    if (totalFixed > 0) {
      this.success(
        `✅ Fixed ${totalFixed} violations in ${this.fixedFiles.length} files`,
      );

      if (this.fixedFiles.length > 0) {
        this.info("Modified files:");
        this.fixedFiles.forEach((file) => this.info(`  - ${file}`));
      }
    } else {
      this.success("✅ No violations found to fix");
    }
  }

  /**
   * Run validate command (for CI/CD)
   */
  async runValidate(options) {
    const files = this.getSourceFiles(options.path, options.ignore);
    const allViolations = [];

    files.forEach((file) => {
      const violations = this.scanFile(file);
      allViolations.push(...violations);
    });

    const critical = allViolations.filter((v) => v.severity === "critical");
    const high = allViolations.filter((v) => v.severity === "high");

    if (options.strict && allViolations.length > 0) {
      this.error(
        `❌ Validation failed: ${allViolations.length} violations found`,
      );
      process.exit(1);
    } else if (critical.length > 0 || high.length > 0) {
      this.error(
        `❌ Validation failed: ${critical.length + high.length} critical/high violations`,
      );
      process.exit(1);
    } else {
      this.success("✅ Cultural compliance validation passed");
      process.exit(0);
    }
  }

  /**
   * Run report command
   */
  async runReport(options) {
    this.info(`📊 Generating compliance report for: ${options.path}`);

    const files = this.getSourceFiles(options.path, options.ignore);
    const allViolations = [];

    files.forEach((file) => {
      const violations = this.scanFile(file);
      allViolations.push(...violations);
    });

    const report = this.generateReport(allViolations, options.format);

    if (options.output) {
      fs.writeFileSync(options.output, report);
      this.success(`📄 Report saved to ${options.output}`);
    } else {
      console.log(report);
    }
  }
}

// Run CLI if called directly
if (require.main === module) {
  const cli = new CulturalComplianceCLI();
  cli.run().catch((error) => {
    console.error("CLI Error:", error);
    process.exit(1);
  });
}

module.exports = CulturalComplianceCLI;

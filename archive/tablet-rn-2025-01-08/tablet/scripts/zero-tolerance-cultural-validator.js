#!/usr/bin/env node
/**
 * Zero-Tolerance Japanese Cultural Compliance Validator
 * Pre-commit hook to prevent cultural violations from entering codebase
 *
 * CRITICAL: This script blocks commits containing cultural violations
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

// Critical cultural compliance rules (ZERO TOLERANCE)
const CULTURAL_RULES = {
  // Forbidden customer terminology - ZERO exceptions
  forbiddenCustomerTerms: [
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
  ],

  // Required customer term - ONLY acceptable term
  requiredCustomerTerm: "お客様",

  // Casual error messages - FORBIDDEN
  casualErrorPatterns: [
    /エラーが発生しました(?!申し訳ございません)/,
    /失敗しました(?!申し訳ございません)/,
    /^すみません(?!、)/,
    /ちょっと待って/,
    /ありがとう(?!ございます)/,
  ],

  // Required keigo prefix for all errors
  requiredErrorPrefix: "申し訳ございません",

  // Required tax notation
  requiredTaxNotation: "税込",

  // Forbidden date formats
  forbiddenDateFormats: [
    /\d{4}\/\d{1,2}\/\d{1,2}/, // 2024/08/06
    /\d{4}-\d{1,2}-\d{1,2}/, // 2024-08-06
    /\d{1,2}\/\d{1,2}\/\d{4}/, // 08/06/2024
  ],

  // Required Japanese date format
  requiredDateFormat: /\d{4}年\d{1,2}月\d{1,2}日/,
};

class CulturalComplianceValidator {
  constructor() {
    this.violations = [];
    this.critical = 0;
    this.high = 0;
    this.medium = 0;
  }

  /**
   * Main validation entry point
   */
  async validateChangedFiles() {
    console.log("🎌 Zero-Tolerance Cultural Compliance Validator");
    console.log("================================================");

    try {
      const changedFiles = this.getChangedFiles();

      if (changedFiles.length === 0) {
        console.log("✅ No files to validate");
        return true;
      }

      console.log(`📋 Validating ${changedFiles.length} changed files...`);

      for (const file of changedFiles) {
        await this.validateFile(file);
      }

      return this.reportResults();
    } catch (error) {
      console.error("❌ Cultural compliance validation failed:", error.message);
      return false;
    }
  }

  /**
   * Get list of changed files in git staging area
   */
  getChangedFiles() {
    try {
      const gitOutput = execSync(
        "git diff --cached --name-only --diff-filter=ACM",
        {
          encoding: "utf8",
          cwd: __dirname,
        },
      ).trim();

      if (!gitOutput) return [];

      return gitOutput
        .split("\n")
        .filter((file) => {
          // Only validate source files
          const ext = path.extname(file);
          return (
            [".ts", ".tsx", ".js", ".jsx"].includes(ext) &&
            !file.includes("node_modules") &&
            !file.includes("coverage") &&
            !file.includes("__tests__") &&
            !file.includes(".test.") &&
            !file.includes(".spec.")
          );
        })
        .map((file) => path.resolve(__dirname, "..", file));
    } catch (error) {
      console.warn(
        "⚠️  Could not get changed files from git, validating all source files",
      );
      return this.getAllSourceFiles();
    }
  }

  /**
   * Get all source files (fallback when git is not available)
   */
  getAllSourceFiles() {
    const srcDir = path.resolve(__dirname, "..", "src");
    const files = [];

    function walkDir(dir) {
      try {
        const items = fs.readdirSync(dir);
        for (const item of items) {
          const fullPath = path.join(dir, item);
          const stat = fs.statSync(fullPath);

          if (
            stat.isDirectory() &&
            !["__tests__", "node_modules", "coverage"].includes(item)
          ) {
            walkDir(fullPath);
          } else if (stat.isFile()) {
            const ext = path.extname(item);
            if (
              [".ts", ".tsx", ".js", ".jsx"].includes(ext) &&
              !item.includes(".test.") &&
              !item.includes(".spec.")
            ) {
              files.push(fullPath);
            }
          }
        }
      } catch (error) {
        // Skip directories we can't read
      }
    }

    walkDir(srcDir);
    return files;
  }

  /**
   * Validate individual file for cultural compliance
   */
  async validateFile(filePath) {
    try {
      if (!fs.existsSync(filePath)) {
        return; // File might have been deleted
      }

      const content = fs.readFileSync(filePath, "utf8");
      const relativePath = path.relative(process.cwd(), filePath);

      // Check for forbidden customer terms (CRITICAL)
      this.checkForbiddenCustomerTerms(content, relativePath);

      // Check for casual error messages (HIGH)
      this.checkCasualErrorMessages(content, relativePath);

      // Check for date format violations (MEDIUM)
      this.checkDateFormats(content, relativePath);

      // Check for missing tax notation (MEDIUM)
      this.checkTaxNotation(content, relativePath);
    } catch (error) {
      console.warn(`⚠️  Could not validate ${filePath}: ${error.message}`);
    }
  }

  /**
   * Check for forbidden customer terms (ZERO TOLERANCE)
   */
  checkForbiddenCustomerTerms(content, filePath) {
    CULTURAL_RULES.forbiddenCustomerTerms.forEach((term) => {
      // Create regex with word boundaries for English terms
      const isEnglish = /^[a-zA-Z]+$/.test(term);
      const regex = isEnglish
        ? new RegExp(`\\b${term}\\b`, "gi")
        : new RegExp(term, "gi");

      let match;
      while ((match = regex.exec(content)) !== null) {
        // Skip if it's in a comment that explains the rule
        const lineStart = content.lastIndexOf("\n", match.index) + 1;
        const lineEnd = content.indexOf("\n", match.index);
        const line = content.substring(lineStart, lineEnd);

        if (
          line.includes("forbidden") ||
          line.includes("AVOID") ||
          line.includes("不可")
        ) {
          continue; // Skip documentation of violations
        }

        const lineNumber = content.substring(0, match.index).split("\n").length;

        this.addViolation({
          file: filePath,
          line: lineNumber,
          severity: "CRITICAL",
          rule: "forbidden-customer-terms",
          message: `Forbidden customer term '${term}' found. Use '${CULTURAL_RULES.requiredCustomerTerm}' instead.`,
          context: line.trim(),
        });

        this.critical++;
      }
    });
  }

  /**
   * Check for casual error messages
   */
  checkCasualErrorMessages(content, filePath) {
    CULTURAL_RULES.casualErrorPatterns.forEach((pattern, index) => {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        const lineNumber = content.substring(0, match.index).split("\n").length;
        const lineStart = content.lastIndexOf("\n", match.index) + 1;
        const lineEnd = content.indexOf("\n", match.index);
        const line = content.substring(lineStart, lineEnd);

        this.addViolation({
          file: filePath,
          line: lineNumber,
          severity: "HIGH",
          rule: "casual-error-messages",
          message: `Casual error message found. Must start with '${CULTURAL_RULES.requiredErrorPrefix}'`,
          context: line.trim(),
        });

        this.high++;
      }
    });
  }

  /**
   * Check for date format violations
   */
  checkDateFormats(content, filePath) {
    CULTURAL_RULES.forbiddenDateFormats.forEach((pattern, index) => {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        // Skip if it's an ISO date or API format
        const context = content.substring(
          Math.max(0, match.index - 20),
          match.index + 20,
        );
        if (
          context.includes("ISO") ||
          context.includes("api") ||
          context.includes("backend")
        ) {
          continue;
        }

        const lineNumber = content.substring(0, match.index).split("\n").length;
        const lineStart = content.lastIndexOf("\n", match.index) + 1;
        const lineEnd = content.indexOf("\n", match.index);
        const line = content.substring(lineStart, lineEnd);

        this.addViolation({
          file: filePath,
          line: lineNumber,
          severity: "MEDIUM",
          rule: "forbidden-date-formats",
          message: `Western date format found. Use Japanese format: YYYY年MM月DD日`,
          context: line.trim(),
        });

        this.medium++;
      }
    });
  }

  /**
   * Check for missing tax notation in price displays
   */
  checkTaxNotation(content, filePath) {
    // Look for price patterns without tax notation
    const pricePatterns = [
      /¥\d{1,3}(?:,\d{3})*(?!\s*\(税[込抜]\))/g,
      /\d+円(?!\s*\(税[込抜]\))/g,
    ];

    pricePatterns.forEach((pattern) => {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        // Skip if it's clearly not a customer-facing price
        const context = content.substring(
          Math.max(0, match.index - 50),
          match.index + 50,
        );
        if (
          context.includes("cost") ||
          context.includes("internal") ||
          context.includes("backend")
        ) {
          continue;
        }

        const lineNumber = content.substring(0, match.index).split("\n").length;
        const lineStart = content.lastIndexOf("\n", match.index) + 1;
        const lineEnd = content.indexOf("\n", match.index);
        const line = content.substring(lineStart, lineEnd);

        this.addViolation({
          file: filePath,
          line: lineNumber,
          severity: "MEDIUM",
          rule: "missing-tax-notation",
          message: `Price without tax notation. Add '(${CULTURAL_RULES.requiredTaxNotation})' for customer-facing prices`,
          context: line.trim(),
        });

        this.medium++;
      }
    });
  }

  /**
   * Add violation to list
   */
  addViolation(violation) {
    this.violations.push(violation);
  }

  /**
   * Report validation results
   */
  reportResults() {
    console.log("\n📊 Cultural Compliance Validation Results");
    console.log("==========================================");

    if (this.violations.length === 0) {
      console.log("✅ No cultural compliance violations found!");
      console.log("🎌 All files meet Japanese cultural standards");
      return true;
    }

    console.log(
      `❌ Found ${this.violations.length} cultural compliance violations:`,
    );
    console.log(`   🔴 CRITICAL: ${this.critical}`);
    console.log(`   🟠 HIGH: ${this.high}`);
    console.log(`   🟡 MEDIUM: ${this.medium}`);

    console.log("\n🚨 VIOLATIONS DETAILS:");
    console.log("======================");

    // Group violations by severity
    const critical = this.violations.filter((v) => v.severity === "CRITICAL");
    const high = this.violations.filter((v) => v.severity === "HIGH");
    const medium = this.violations.filter((v) => v.severity === "MEDIUM");

    // Show critical violations first (these block commits)
    if (critical.length > 0) {
      console.log("\n🔴 CRITICAL VIOLATIONS (COMMIT BLOCKED):");
      critical.forEach((v) => this.printViolation(v));
    }

    if (high.length > 0) {
      console.log("\n🟠 HIGH SEVERITY VIOLATIONS:");
      high.forEach((v) => this.printViolation(v));
    }

    if (medium.length > 0) {
      console.log("\n🟡 MEDIUM SEVERITY VIOLATIONS:");
      medium.forEach((v) => this.printViolation(v));
    }

    console.log("\n📋 REMEDIATION GUIDE:");
    console.log("=====================");
    console.log("• Replace forbidden customer terms with お客様");
    console.log("• Use 申し訳ございません for all error messages");
    console.log("• Use Japanese date format: YYYY年MM月DD日");
    console.log("• Add (税込) notation to customer-facing prices");

    // Block commit if there are critical violations
    if (this.critical > 0) {
      console.log("\n🚫 COMMIT BLOCKED due to critical cultural violations");
      console.log("   Fix all CRITICAL violations before committing");
      return false;
    }

    // Allow commit with warnings for non-critical violations
    if (this.high > 0 || this.medium > 0) {
      console.log("\n⚠️  COMMIT ALLOWED with cultural compliance warnings");
      console.log("   Please address HIGH and MEDIUM violations soon");
      return true;
    }

    return true;
  }

  /**
   * Print individual violation
   */
  printViolation(violation) {
    console.log(`   ${violation.file}:${violation.line}`);
    console.log(`   Rule: ${violation.rule}`);
    console.log(`   Message: ${violation.message}`);
    console.log(`   Context: ${violation.context}`);
    console.log("");
  }
}

// Main execution
async function main() {
  const validator = new CulturalComplianceValidator();
  const isValid = await validator.validateChangedFiles();

  if (!isValid) {
    console.log(
      "\n💡 TIP: Use the cultural compliance utility to fix violations:",
    );
    console.log("   npm run cultural:fix");
    process.exit(1);
  }

  process.exit(0);
}

// Run if called directly
if (require.main === module) {
  main().catch((error) => {
    console.error("❌ Cultural compliance validation failed:", error);
    process.exit(1);
  });
}

module.exports = CulturalComplianceValidator;

#!/usr/bin/env node

/**
 * TruthGuardian Pre-Commit Hook
 *
 * Comprehensive pre-commit validation system that prevents fabrication patterns,
 * TypeScript 'any' types, and cultural compliance violations from entering the codebase.
 *
 * This script enforces ZERO tolerance policies for:
 * - Fabrication patterns (workflowResults.push(true), etc.)
 * - TypeScript 'any' types
 * - Mock usage >20% threshold violations
 * - Cultural compliance violations (must use お客様, not customer/client)
 * - Professional naming violations (Marvel references forbidden)
 *
 * Usage: node truthguardian-pre-commit.js
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

// Import TruthGuardian core components
const {
  TruthGuardianCore,
  FabricationPatternDetector,
} = require("./truthguardian-core.js");

/**
 * Pre-Commit Validation Engine
 */
class TruthGuardianPreCommit {
  constructor() {
    this.guardian = new TruthGuardianCore({
      detection: {
        fabricationThreshold: 0.0, // Zero tolerance in pre-commit
        similarityThreshold: 0.5,
        mockUsageThreshold: 20,
        anyTypeThreshold: 0, // Absolute zero tolerance
      },
    });

    this.violations = [];
    this.blockedCommit = false;
    this.startTime = Date.now();
  }

  /**
   * Main validation entry point
   */
  async validatePreCommit() {
    console.log("🛡️ TruthGuardian pre-commit validation starting...");

    try {
      // Get staged files for commit
      const stagedFiles = this.getStagedFiles();

      if (stagedFiles.length === 0) {
        console.log("✅ No files staged for commit");
        return this.exitSuccess();
      }

      console.log(`🔍 Validating ${stagedFiles.length} staged files...`);

      // Run all validation checks
      await this.runFabricationPatternCheck(stagedFiles);
      await this.runAnyTypeCheck(stagedFiles);
      await this.runMockUsageCheck(stagedFiles);
      await this.runCulturalComplianceCheck(stagedFiles);
      await this.runTestExecutionCheck(stagedFiles);
      await this.runSimilarityCheck(stagedFiles);

      // Process results
      if (this.blockedCommit) {
        return this.exitBlocked();
      } else {
        return this.exitSuccess();
      }
    } catch (error) {
      console.error(
        "❌ TruthGuardian pre-commit validation failed:",
        error.message,
      );
      this.recordCriticalError(error);
      return this.exitBlocked();
    }
  }

  /**
   * Get list of staged files for commit
   */
  getStagedFiles() {
    try {
      const output = execSync("git diff --cached --name-only", {
        encoding: "utf8",
      });
      return output
        .trim()
        .split("\n")
        .filter((file) => {
          // Only process relevant file types
          return (
            file.length > 0 &&
            (file.endsWith(".js") ||
              file.endsWith(".ts") ||
              file.endsWith(".jsx") ||
              file.endsWith(".tsx") ||
              file.includes("test") ||
              file.includes("spec"))
          );
        });
    } catch (error) {
      console.warn("Warning: Could not get staged files:", error.message);
      return [];
    }
  }

  /**
   * CRITICAL: Fabrication Pattern Detection
   */
  async runFabricationPatternCheck(files) {
    console.log("🔍 Checking for fabrication patterns...");

    const detector = new FabricationPatternDetector();
    let foundViolations = false;

    for (const file of files) {
      if (!fs.existsSync(file)) continue;

      try {
        const content = fs.readFileSync(file, "utf8");
        const result = detector.detectPatterns(content, file);

        if (result.violations.length > 0) {
          foundViolations = true;

          // Check for CRITICAL patterns that trigger emergency stop
          const criticalViolations = result.violations.filter(
            (v) => v.severity === "CRITICAL",
          );

          if (criticalViolations.length > 0) {
            this.recordEmergencyStopViolation("CRITICAL_FABRICATION_PATTERNS", {
              file: file,
              violations: criticalViolations,
              evidence: result,
            });
          } else {
            this.violations.push({
              type: "FABRICATION_PATTERNS",
              severity: result.riskLevel,
              file: file,
              violations: result.violations,
              blocking:
                result.riskLevel === "HIGH" || result.riskLevel === "CRITICAL",
            });
          }
        }
      } catch (error) {
        console.warn(`Warning: Could not scan ${file}:`, error.message);
      }
    }

    if (foundViolations) {
      console.log("⚠️  Fabrication patterns detected in staged files");
    } else {
      console.log("✅ No fabrication patterns found");
    }
  }

  /**
   * ZERO TOLERANCE: TypeScript 'any' Type Check
   */
  async runAnyTypeCheck(files) {
    console.log("🔍 Checking for TypeScript any types (zero tolerance)...");

    const anyTypePattern = /:\s*any[^a-zA-Z]/g;
    let foundAnyTypes = false;
    let anyTypeCount = 0;

    for (const file of files) {
      if (
        !fs.existsSync(file) ||
        !(file.endsWith(".ts") || file.endsWith(".tsx"))
      ) {
        continue;
      }

      try {
        const content = fs.readFileSync(file, "utf8");

        // Skip comments and string literals
        const cleanContent = content
          .replace(/\/\*[\s\S]*?\*\//g, "") // Block comments
          .replace(/\/\/.*$/gm, "") // Line comments
          .replace(/['"`].*?['"`]/g, ""); // String literals

        const matches = [...cleanContent.matchAll(anyTypePattern)];

        if (matches.length > 0) {
          foundAnyTypes = true;
          anyTypeCount += matches.length;

          this.violations.push({
            type: "ANY_TYPES",
            severity: "CRITICAL",
            file: file,
            count: matches.length,
            locations: this.getLineNumbers(content, matches),
            blocking: true, // Always blocks commit
          });
        }
      } catch (error) {
        console.warn(
          `Warning: Could not check ${file} for any types:`,
          error.message,
        );
      }
    }

    if (foundAnyTypes) {
      console.log(
        `❌ Found ${anyTypeCount} any types - ZERO TOLERANCE VIOLATED`,
      );
      this.blockedCommit = true;
    } else {
      console.log("✅ No any types found");
    }
  }

  /**
   * Mock Usage Ratio Validation (20% limit)
   */
  async runMockUsageCheck(files) {
    console.log("🔍 Validating mock usage ratios (<20% limit)...");

    for (const file of files) {
      if (
        !fs.existsSync(file) ||
        !(file.includes("test") || file.includes("spec"))
      ) {
        continue;
      }

      try {
        const content = fs.readFileSync(file, "utf8");

        const mockCount = (
          content.match(
            /jest\.mock|mockResolvedValue|mockImplementation|mockReturnValue/g,
          ) || []
        ).length;
        const testCount = (content.match(/it\s*\(|test\s*\(/g) || []).length;

        if (testCount > 0) {
          const mockRatio = (mockCount / testCount) * 100;

          if (mockRatio > 20) {
            this.violations.push({
              type: "EXCESSIVE_MOCKING",
              severity: "HIGH",
              file: file,
              mockCount: mockCount,
              testCount: testCount,
              ratio: mockRatio.toFixed(1),
              blocking: true,
            });

            console.log(
              `⚠️  ${file}: ${mockRatio.toFixed(1)}% mock usage (limit: 20%)`,
            );
          }
        }
      } catch (error) {
        console.warn(
          `Warning: Could not check mock usage in ${file}:`,
          error.message,
        );
      }
    }

    const excessiveMockFiles = this.violations.filter(
      (v) => v.type === "EXCESSIVE_MOCKING",
    ).length;
    if (excessiveMockFiles > 0) {
      console.log(`❌ ${excessiveMockFiles} files exceed 20% mock usage limit`);
      this.blockedCommit = true;
    } else {
      console.log("✅ All test files within 20% mock usage limit");
    }
  }

  /**
   * Cultural Compliance Check (Japanese business requirements)
   */
  async runCulturalComplianceCheck(files) {
    console.log("🔍 Validating cultural compliance (お客様 requirement)...");

    // Forbidden terminology patterns
    const forbiddenTerms = [
      { term: "customer", correct: "お客様" },
      { term: "client", correct: "お客様" },
      { term: "user", correct: "お客様" },
      { term: "顧客", correct: "お客様" },
    ];

    // Professional naming violations (Marvel references)
    const namingViolations = [
      "Iron Man",
      "Tony Stark",
      "Hulk",
      "Banner",
      "Thor",
      "Loki",
      "Captain",
      "America",
      "Marvel",
      "Avenger",
      "Spider-Man",
    ];

    let foundCulturalViolations = false;

    for (const file of files) {
      if (!fs.existsSync(file)) continue;

      try {
        const content = fs.readFileSync(file, "utf8");
        const violations = [];

        // Check for forbidden terminology
        forbiddenTerms.forEach(({ term, correct }) => {
          const regex = new RegExp(`\\b${term}\\b`, "gi");
          const matches = [...content.matchAll(regex)];

          if (matches.length > 0) {
            violations.push({
              type: "FORBIDDEN_TERMINOLOGY",
              term: term,
              correct: correct,
              count: matches.length,
              locations: this.getLineNumbers(content, matches),
            });
          }
        });

        // Check for professional naming violations
        namingViolations.forEach((name) => {
          const regex = new RegExp(`\\b${name.replace(" ", "\\s*")}\\b`, "gi");
          const matches = [...content.matchAll(regex)];

          if (matches.length > 0) {
            violations.push({
              type: "PROFESSIONAL_NAMING",
              term: name,
              count: matches.length,
              locations: this.getLineNumbers(content, matches),
            });
          }
        });

        if (violations.length > 0) {
          foundCulturalViolations = true;
          this.violations.push({
            type: "CULTURAL_COMPLIANCE",
            severity: "HIGH",
            file: file,
            violations: violations,
            blocking: true,
          });
        }
      } catch (error) {
        console.warn(
          `Warning: Could not check cultural compliance in ${file}:`,
          error.message,
        );
      }
    }

    if (foundCulturalViolations) {
      console.log("❌ Cultural compliance violations found");
      this.blockedCommit = true;
    } else {
      console.log("✅ Cultural compliance validated");
    }
  }

  /**
   * Test Execution Validation
   */
  async runTestExecutionCheck(files) {
    console.log("🔍 Validating test execution capability...");

    const testFiles = files.filter(
      (file) =>
        (file.includes("test") || file.includes("spec")) && fs.existsSync(file),
    );

    if (testFiles.length === 0) {
      console.log("ℹ️  No test files in commit");
      return;
    }

    let invalidTestFiles = 0;

    for (const testFile of testFiles) {
      try {
        // Basic syntax check for test files
        const content = fs.readFileSync(testFile, "utf8");

        // Check for meaningless test patterns
        const suspiciousPatterns = [
          /workflowResults\.push\(true\)/g,
          /expect\(true\)\.toBe\(true\)/g,
          /results\.push\(.*\)/g,
        ];

        let hasSuspiciousPatterns = false;
        suspiciousPatterns.forEach((pattern) => {
          if (pattern.test(content)) {
            hasSuspiciousPatterns = true;
          }
        });

        if (hasSuspiciousPatterns) {
          invalidTestFiles++;
          this.violations.push({
            type: "SUSPICIOUS_TEST_PATTERNS",
            severity: "CRITICAL",
            file: testFile,
            blocking: true,
          });
        }
      } catch (error) {
        console.warn(
          `Warning: Could not validate test file ${testFile}:`,
          error.message,
        );
      }
    }

    if (invalidTestFiles > 0) {
      console.log(
        `❌ ${invalidTestFiles} test files contain suspicious patterns`,
      );
      this.blockedCommit = true;
    } else {
      console.log("✅ Test files appear valid");
    }
  }

  /**
   * Similarity Check for Duplicate Content
   */
  async runSimilarityCheck(files) {
    console.log("🔍 Checking for duplicate/similar content...");

    if (files.length < 2) {
      console.log("ℹ️  Not enough files for similarity check");
      return;
    }

    const { SimilarityDetector } = require("./truthguardian-core.js");
    const detector = new SimilarityDetector();

    let foundSimilarContent = false;

    // Compare each file with every other file
    for (let i = 0; i < files.length; i++) {
      for (let j = i + 1; j < files.length; j++) {
        const file1 = files[i];
        const file2 = files[j];

        if (!fs.existsSync(file1) || !fs.existsSync(file2)) continue;

        try {
          const content1 = fs.readFileSync(file1, "utf8");
          const content2 = fs.readFileSync(file2, "utf8");

          const similarity = detector.calculateSimilarity(content1, content2);

          if (similarity.overall > 0.7) {
            foundSimilarContent = true;
            this.violations.push({
              type: "HIGH_SIMILARITY",
              severity: "HIGH",
              files: [file1, file2],
              similarity: similarity.overall,
              blocking: similarity.overall > 0.8,
            });

            console.log(
              `⚠️  High similarity (${(similarity.overall * 100).toFixed(1)}%) between ${file1} and ${file2}`,
            );
          }
        } catch (error) {
          console.warn(
            `Warning: Could not compare ${file1} and ${file2}:`,
            error.message,
          );
        }
      }
    }

    if (foundSimilarContent) {
      const blockingSimilarities = this.violations.filter(
        (v) => v.type === "HIGH_SIMILARITY" && v.blocking,
      ).length;

      if (blockingSimilarities > 0) {
        console.log(
          `❌ ${blockingSimilarities} file pairs have suspicious similarity`,
        );
        this.blockedCommit = true;
      }
    } else {
      console.log("✅ No suspicious similarities found");
    }
  }

  /**
   * Record emergency stop violation
   */
  recordEmergencyStopViolation(type, details) {
    console.error(`🚨 EMERGENCY STOP: ${type}`);

    // Create emergency stop flag
    const emergencyFlag = path.join(
      process.cwd(),
      ".truthguardian-emergency-stop",
    );
    const emergencyData = {
      triggered: new Date().toISOString(),
      type: type,
      details: details,
      commitHash: this.getCurrentCommitHash(),
    };

    fs.writeFileSync(emergencyFlag, JSON.stringify(emergencyData, null, 2));

    this.blockedCommit = true;
    this.violations.push({
      type: "EMERGENCY_STOP",
      severity: "CRITICAL",
      reason: type,
      details: details,
      blocking: true,
    });
  }

  /**
   * Record critical error
   */
  recordCriticalError(error) {
    this.violations.push({
      type: "VALIDATION_ERROR",
      severity: "CRITICAL",
      error: error.message,
      blocking: true,
    });
    this.blockedCommit = true;
  }

  /**
   * Get line numbers for regex matches
   */
  getLineNumbers(content, matches) {
    const lines = content.split("\n");
    return matches.map((match) => {
      const beforeMatch = content.substring(0, match.index);
      const lineNumber = beforeMatch.split("\n").length;
      return {
        line: lineNumber,
        content: lines[lineNumber - 1] || "",
        match: match[0],
      };
    });
  }

  /**
   * Get current commit hash for reference
   */
  getCurrentCommitHash() {
    try {
      return execSync("git rev-parse HEAD", { encoding: "utf8" }).trim();
    } catch (error) {
      return "unknown";
    }
  }

  /**
   * Exit with success (allow commit)
   */
  exitSuccess() {
    const duration = Date.now() - this.startTime;
    console.log(`✅ TruthGuardian validation passed (${duration}ms)`);
    console.log("🛡️ Commit approved - no fabrication patterns detected");

    // Log success to file
    this.logValidationResult("SUCCESS", {
      duration: duration,
      violationsFound: this.violations.length,
      timestamp: new Date().toISOString(),
    });

    process.exit(0);
  }

  /**
   * Exit with failure (block commit)
   */
  exitBlocked() {
    const duration = Date.now() - this.startTime;
    const criticalViolations = this.violations.filter(
      (v) => v.severity === "CRITICAL",
    ).length;
    const emergencyStops = this.violations.filter(
      (v) => v.type === "EMERGENCY_STOP",
    ).length;

    console.error(`\n❌ COMMIT BLOCKED by TruthGuardian (${duration}ms)`);
    console.error(
      `🚫 Found ${this.violations.length} violations (${criticalViolations} critical)`,
    );

    if (emergencyStops > 0) {
      console.error("\n🚨🚨🚨 EMERGENCY STOP ACTIVATED 🚨🚨🚨");
      console.error("⚠️  CRITICAL fabrication patterns detected");
      console.error("⚠️  HUMAN REVIEW REQUIRED immediately");
      console.error("⚠️  DO NOT attempt to bypass these checks");
    }

    // Display detailed violation report
    this.displayViolationReport();

    // Log failure to file
    this.logValidationResult("BLOCKED", {
      duration: duration,
      violations: this.violations,
      emergencyStops: emergencyStops,
      timestamp: new Date().toISOString(),
    });

    // Write blocking reason to file for scripts to read
    fs.writeFileSync(
      ".truthguardian-last-error",
      this.generateBlockingReason(),
    );

    process.exit(1);
  }

  /**
   * Display detailed violation report
   */
  displayViolationReport() {
    console.error("\n📋 VIOLATION DETAILS:");

    this.violations.forEach((violation, index) => {
      console.error(
        `\n${index + 1}. ${violation.type} - ${violation.severity}`,
      );

      if (violation.file) {
        console.error(`   File: ${violation.file}`);
      }

      if (violation.files) {
        console.error(`   Files: ${violation.files.join(", ")}`);
      }

      switch (violation.type) {
        case "ANY_TYPES":
          console.error(
            `   Found ${violation.count} any types (zero tolerance)`,
          );
          violation.locations.forEach((loc) => {
            console.error(`     Line ${loc.line}: ${loc.content.trim()}`);
          });
          break;

        case "EXCESSIVE_MOCKING":
          console.error(`   Mock ratio: ${violation.ratio}% (limit: 20%)`);
          console.error(
            `   Mocks: ${violation.mockCount}, Tests: ${violation.testCount}`,
          );
          break;

        case "CULTURAL_COMPLIANCE":
          violation.violations.forEach((v) => {
            console.error(
              `   ${v.type}: "${v.term}" (should use "${v.correct || "professional naming"}")`,
            );
          });
          break;

        case "HIGH_SIMILARITY":
          console.error(
            `   Similarity: ${(violation.similarity * 100).toFixed(1)}%`,
          );
          break;

        case "FABRICATION_PATTERNS":
          console.error(
            `   ${violation.violations.length} fabrication patterns found`,
          );
          violation.violations.forEach((v) => {
            console.error(`     ${v.pattern}: ${v.rule.description}`);
          });
          break;
      }
    });

    console.error("\n🛠️  REMEDIATION REQUIRED:");
    console.error("1. Fix all violations listed above");
    console.error('2. Use proper TypeScript types instead of "any"');
    console.error("3. Use お客様 instead of customer/client/user");
    console.error("4. Reduce mock usage to <20% of tests");
    console.error("5. Remove fabrication patterns from test files");
    console.error("6. Ensure unique implementations (no copy-paste)");
    console.error("\n📚 Reference: CLAUDE.md - TruthGuardian Requirements");
  }

  /**
   * Generate blocking reason for external scripts
   */
  generateBlockingReason() {
    const reasons = [];

    this.violations.forEach((violation) => {
      switch (violation.type) {
        case "ANY_TYPES":
          reasons.push(`${violation.count} any types found (zero tolerance)`);
          break;
        case "EXCESSIVE_MOCKING":
          reasons.push(`Mock usage ${violation.ratio}% exceeds 20% limit`);
          break;
        case "CULTURAL_COMPLIANCE":
          reasons.push("Cultural compliance violations found");
          break;
        case "FABRICATION_PATTERNS":
          reasons.push("Fabrication patterns detected");
          break;
        case "EMERGENCY_STOP":
          reasons.push("EMERGENCY STOP: Critical fabrication patterns");
          break;
      }
    });

    return reasons.join("; ");
  }

  /**
   * Log validation result to file
   */
  logValidationResult(result, data) {
    const logDir = path.join(process.cwd(), "logs");
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }

    const logFile = path.join(logDir, "truthguardian-precommit.log");
    const logEntry = {
      result: result,
      timestamp: new Date().toISOString(),
      commitHash: this.getCurrentCommitHash(),
      ...data,
    };

    fs.appendFileSync(logFile, JSON.stringify(logEntry) + "\n");
  }
}

// Execute pre-commit validation
if (require.main === module) {
  const preCommit = new TruthGuardianPreCommit();
  preCommit.validatePreCommit().catch((error) => {
    console.error("Pre-commit validation crashed:", error);
    process.exit(1);
  });
}

module.exports = TruthGuardianPreCommit;

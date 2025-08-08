#!/usr/bin/env node

/**
 * Coverage Reality Validation Script
 *
 * Validates that coverage reports reflect actual test execution
 * Prevents the exact fabrication pattern from the SalonXJP crisis:
 * - Coverage claims without test execution
 * - High coverage percentages with minimal real testing
 * - Mock-heavy tests that don't test business logic
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

class CoverageValidator {
  constructor() {
    this.coveragePath = path.join(
      process.cwd(),
      "coverage/coverage-summary.json",
    );
    this.violations = [];
  }

  log(level, message, details = []) {
    const symbols = {
      INFO: "ℹ️",
      WARN: "⚠️",
      ERROR: "❌",
      SUCCESS: "✅",
    };

    console.log(`${symbols[level]} ${message}`);
    details.forEach((detail) => console.log(`  ${detail}`));
  }

  validateCoverageExists() {
    if (!fs.existsSync(this.coveragePath)) {
      throw new Error(
        "Coverage report not found. Run tests with --coverage first.",
      );
    }

    this.log("INFO", "Coverage report found");
    return true;
  }

  readCoverageReport() {
    try {
      const coverage = JSON.parse(fs.readFileSync(this.coveragePath, "utf8"));
      this.log(
        "INFO",
        `Coverage report loaded: ${coverage.total.lines.pct}% line coverage`,
      );
      return coverage;
    } catch (error) {
      throw new Error(`Failed to read coverage report: ${error.message}`);
    }
  }

  runTestsAndCountExecution() {
    try {
      this.log("INFO", "Running tests to validate actual execution...");

      // Run tests with verbose output to analyze execution
      const testOutput = execSync(
        "npm test -- --passWithNoTests --verbose --no-coverage",
        {
          encoding: "utf8",
          timeout: 60000,
        },
      );

      // Count actual test executions
      const testsRun = (testOutput.match(/✓/g) || []).length;
      const testsFailed = (testOutput.match(/✕/g) || []).length;
      const totalTests = testsRun + testsFailed;

      this.log(
        "INFO",
        `Test execution results: ${testsRun} passed, ${testsFailed} failed, ${totalTests} total`,
      );

      return {
        testsRun,
        testsFailed,
        totalTests,
        output: testOutput,
      };
    } catch (error) {
      this.log("ERROR", "Failed to run tests for validation", [error.message]);
      return {
        testsRun: 0,
        testsFailed: 0,
        totalTests: 0,
        output: "",
        error: error.message,
      };
    }
  }

  analyzeTestQuality(testOutput) {
    const businessLogicPatterns = [
      /calling.*Service\./gi,
      /executing.*Component/gi,
      /processing.*payment/gi,
      /validating.*cultural/gi,
      /testing.*business.*logic/gi,
    ];

    const mockPatterns = [
      /mock.*called/gi,
      /jest\.fn\(\)/gi,
      /mockResolvedValue/gi,
      /mockImplementation/gi,
      /\.mockReturnValue/gi,
    ];

    let businessLogicCalls = 0;
    let mockCalls = 0;

    businessLogicPatterns.forEach((pattern) => {
      const matches = testOutput.match(pattern) || [];
      businessLogicCalls += matches.length;
    });

    mockPatterns.forEach((pattern) => {
      const matches = testOutput.match(pattern) || [];
      mockCalls += matches.length;
    });

    const mockRatio = mockCalls / (businessLogicCalls + mockCalls + 1);

    this.log("INFO", `Test quality analysis:`, [
      `Business logic calls: ${businessLogicCalls}`,
      `Mock calls: ${mockCalls}`,
      `Mock ratio: ${(mockRatio * 100).toFixed(1)}%`,
    ]);

    return {
      businessLogicCalls,
      mockCalls,
      mockRatio,
    };
  }

  validateCoverageAccuracy(coverage, execution) {
    const violations = [];

    // Critical Pattern 1: Coverage without execution (smoking gun from crisis)
    if (coverage.total.lines.pct > 0 && execution.testsRun === 0) {
      violations.push({
        level: "CRITICAL",
        pattern: "COVERAGE_WITHOUT_EXECUTION",
        description: "Coverage reported but no tests executed",
        evidence: `${coverage.total.lines.pct}% coverage claimed, 0 tests executed`,
        crisisPattern:
          "This exact pattern was the smoking gun in the SalonXJP crisis",
      });
    }

    // Critical Pattern 2: High coverage with minimal testing
    if (coverage.total.lines.pct > 50 && execution.testsRun < 5) {
      violations.push({
        level: "CRITICAL",
        pattern: "SUSPICIOUS_HIGH_COVERAGE",
        description: "High coverage with minimal test execution",
        evidence: `${coverage.total.lines.pct}% coverage with only ${execution.testsRun} tests`,
        crisisPattern: "High coverage claims with minimal real testing",
      });
    }

    // High Pattern 3: Coverage increase without proportional tests
    const expectedTests = Math.max(
      Math.floor(coverage.total.lines.pct / 10),
      1,
    );
    if (execution.testsRun > 0 && execution.testsRun < expectedTests) {
      violations.push({
        level: "HIGH",
        pattern: "DISPROPORTIONATE_COVERAGE",
        description: "Coverage percentage not proportional to test count",
        evidence: `${coverage.total.lines.pct}% coverage but only ${execution.testsRun} tests (expected ~${expectedTests})`,
        crisisPattern:
          "Mock-heavy tests inflating coverage without real validation",
      });
    }

    return violations;
  }

  validateMockUsage() {
    const violations = [];
    const testFiles = this.findTestFiles();

    this.log(
      "INFO",
      `Analyzing mock usage in ${testFiles.length} test files...`,
    );

    for (const testFile of testFiles) {
      try {
        const content = fs.readFileSync(testFile, "utf8");

        const mockCount = (
          content.match(
            /jest\.(mock|fn)\(|mockResolvedValue|mockImplementation/g,
          ) || []
        ).length;
        const testCount = (content.match(/it\(|test\(/g) || []).length;

        if (testCount > 0) {
          const mockRatio = (mockCount / testCount) * 100;

          // Critical: >50% mocking (crisis threshold)
          if (mockRatio > 50) {
            violations.push({
              level: "CRITICAL",
              pattern: "EXCESSIVE_MOCKING",
              description: `Excessive mocking in ${testFile}`,
              evidence: `${mockRatio.toFixed(1)}% mock ratio (${mockCount} mocks, ${testCount} tests)`,
              crisisPattern:
                "Excessive mocking was a key fabrication indicator",
            });
          }
          // High: >20% mocking (warning threshold)
          else if (mockRatio > 20) {
            violations.push({
              level: "HIGH",
              pattern: "HIGH_MOCK_USAGE",
              description: `High mock usage in ${testFile}`,
              evidence: `${mockRatio.toFixed(1)}% mock ratio (limit: 20%)`,
              crisisPattern: "Mock-heavy tests reduce real validation",
            });
          }
        }
      } catch (error) {
        this.log("WARN", `Could not analyze ${testFile}: ${error.message}`);
      }
    }

    return violations;
  }

  findTestFiles() {
    const { execSync } = require("child_process");
    try {
      const files = execSync('find src/ -name "*.test.*" -o -name "*.spec.*"', {
        encoding: "utf8",
      });
      return files.split("\n").filter((f) => f.trim().length > 0);
    } catch (error) {
      this.log("WARN", "Could not find test files");
      return [];
    }
  }

  checkForFabricationPatterns() {
    const violations = [];
    const testFiles = this.findTestFiles();

    this.log(
      "INFO",
      "Scanning for specific fabrication patterns from the crisis...",
    );

    for (const testFile of testFiles) {
      try {
        const content = fs.readFileSync(testFile, "utf8");

        // Pattern 1: The smoking gun - workflowResults.push(true)
        if (content.includes("workflowResults.push(true)")) {
          violations.push({
            level: "CRITICAL",
            pattern: "SMOKING_GUN_FABRICATION",
            description: `Fabrication smoking gun detected in ${testFile}`,
            evidence: "workflowResults.push(true) pattern found",
            crisisPattern:
              "This exact pattern caused the SalonXJP fabrication crisis",
            location: testFile,
          });
        }

        // Pattern 2: Meaningless assertions
        if (content.match(/expect\(.*\.every\(.*\)\)\.toBe\(true\)/g)) {
          violations.push({
            level: "CRITICAL",
            pattern: "MEANINGLESS_ASSERTIONS",
            description: `Meaningless assertions in ${testFile}`,
            evidence: "expect(array.every()).toBe(true) patterns found",
            crisisPattern:
              "Assertions that always pass provide false confidence",
          });
        }

        // Pattern 3: Mock-only test files
        const mockCount = (content.match(/jest\.mock/g) || []).length;
        const actualLogicCount = (
          content.match(/expect\((?!.*mock).*\)/g) || []
        ).length;

        if (mockCount > 5 && actualLogicCount === 0) {
          violations.push({
            level: "HIGH",
            pattern: "MOCK_ONLY_FILE",
            description: `Mock-only test file detected: ${testFile}`,
            evidence: `${mockCount} mocks with no real business logic tests`,
            crisisPattern: "Mock-only tests were epidemic in the crisis",
          });
        }
      } catch (error) {
        this.log("WARN", `Could not scan ${testFile}: ${error.message}`);
      }
    }

    return violations;
  }

  generateReport(coverage, execution, violations) {
    const report = {
      timestamp: new Date().toISOString(),
      validator: "TruthGuardian Coverage Validator",
      version: "1.0.0",

      coverageReport: {
        lines: coverage.total.lines.pct,
        statements: coverage.total.statements.pct,
        functions: coverage.total.functions.pct,
        branches: coverage.total.branches.pct,
      },

      executionValidation: {
        testsRun: execution.testsRun,
        testsFailed: execution.testsFailed,
        totalTests: execution.totalTests,
        executionError: execution.error || null,
      },

      violations: violations,

      riskAssessment: {
        fabricationRisk: violations.some((v) => v.level === "CRITICAL")
          ? "CRITICAL"
          : violations.some((v) => v.level === "HIGH")
            ? "HIGH"
            : "LOW",
        totalViolations: violations.length,
        criticalViolations: violations.filter((v) => v.level === "CRITICAL")
          .length,
        crisisPatterns: violations.filter((v) => v.crisisPattern).length,
      },

      recommendations: this.generateRecommendations(violations),
    };

    const reportPath = path.join(
      process.cwd(),
      "coverage-validation-report.json",
    );
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    this.log("SUCCESS", `Coverage validation report saved: ${reportPath}`);
    return report;
  }

  generateRecommendations(violations) {
    const recommendations = [];

    if (violations.some((v) => v.pattern === "COVERAGE_WITHOUT_EXECUTION")) {
      recommendations.push(
        "URGENT: Coverage is being reported without actual test execution - investigate immediately",
      );
    }

    if (violations.some((v) => v.pattern === "EXCESSIVE_MOCKING")) {
      recommendations.push(
        "Reduce mock usage to <20% per test file - focus on testing real business logic",
      );
    }

    if (violations.some((v) => v.pattern === "SMOKING_GUN_FABRICATION")) {
      recommendations.push(
        "CRITICAL: Remove all workflowResults.push(true) fabrication patterns immediately",
      );
    }

    if (violations.length === 0) {
      recommendations.push(
        "Coverage validation passed - continue monitoring for fabrication patterns",
      );
    } else {
      recommendations.push(
        "Address all violations before proceeding with deployment",
      );
      recommendations.push(
        "Review testing strategy to ensure real business logic validation",
      );
    }

    return recommendations;
  }

  async validate() {
    try {
      this.log(
        "INFO",
        "🛡️ TruthGuardian: Starting coverage reality validation...",
      );

      // Step 1: Validate coverage report exists
      this.validateCoverageExists();

      // Step 2: Read coverage data
      const coverage = this.readCoverageReport();

      // Step 3: Run tests and analyze execution
      const execution = this.runTestsAndCountExecution();
      const quality = this.analyzeTestQuality(execution.output);

      // Step 4: Check for fabrication patterns
      const fabricationViolations = this.checkForFabricationPatterns();

      // Step 5: Validate coverage accuracy
      const accuracyViolations = this.validateCoverageAccuracy(
        coverage,
        execution,
      );

      // Step 6: Check mock usage
      const mockViolations = this.validateMockUsage();

      // Combine all violations
      const allViolations = [
        ...fabricationViolations,
        ...accuracyViolations,
        ...mockViolations,
      ];

      // Step 7: Generate report
      const report = this.generateReport(coverage, execution, allViolations);

      // Step 8: Output results
      this.log("INFO", "📊 Coverage Validation Summary:", [
        `Reported coverage: ${coverage.total.lines.pct}%`,
        `Tests executed: ${execution.testsRun}`,
        `Violations found: ${allViolations.length}`,
        `Critical violations: ${allViolations.filter((v) => v.level === "CRITICAL").length}`,
      ]);

      if (allViolations.length > 0) {
        this.log("ERROR", "❌ Coverage validation FAILED:");
        allViolations.forEach((violation) => {
          this.log("ERROR", `${violation.level}: ${violation.description}`, [
            `Evidence: ${violation.evidence}`,
            `Pattern: ${violation.crisisPattern || "Quality violation"}`,
          ]);
        });

        return false;
      } else {
        this.log(
          "SUCCESS",
          "✅ Coverage validation PASSED - no fabrication patterns detected",
        );
        return true;
      }
    } catch (error) {
      this.log("ERROR", `Coverage validation failed: ${error.message}`);
      return false;
    }
  }
}

// CLI interface
async function main() {
  const validator = new CoverageValidator();
  const isValid = await validator.validate();

  process.exit(isValid ? 0 : 1);
}

if (require.main === module) {
  main();
}

module.exports = CoverageValidator;

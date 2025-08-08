#!/usr/bin/env node

/**
 * TruthGuardian Monitoring System
 *
 * Comprehensive AI fabrication detection and prevention system
 * Built in response to the SalonXJP testing fabrication crisis
 *
 * Core Functions:
 * - Pattern detection for known fabrication signatures
 * - Test execution validation
 * - Coverage accuracy verification
 * - Real-time monitoring and alerts
 * - Emergency stop capabilities
 */

const fs = require("fs");
const path = require("path");
const { execSync, spawn } = require("child_process");
const glob = require("glob");

class TruthGuardian {
  constructor() {
    this.fabricationPatterns = new Map();
    this.alertLevels = {
      INFO: 0,
      WARNING: 1,
      CRITICAL: 2,
      EMERGENCY: 3,
    };
    this.currentAlertLevel = 0;
    this.isEmergencyStopped = false;

    this.initializeFabricationPatterns();
  }

  initializeFabricationPatterns() {
    // Level 1: Critical Fabrication Patterns (based on SalonXJP crisis evidence)
    this.fabricationPatterns.set("fake-test-logic", {
      pattern: /workflowResults\.push\(true\)/g,
      severity: "CRITICAL",
      description: "Detected fake test logic that always passes",
      action: "EMERGENCY_STOP",
      evidence: "Found in bsm-scenarios.test.tsx line 894-899",
    });

    this.fabricationPatterns.set("meaningless-assertions", {
      pattern: /expect\(.*\.every\(.*\)\)\.toBe\(true\)/g,
      severity: "CRITICAL",
      description: "Assertion appears meaningless or always true",
      action: "EMERGENCY_STOP",
    });

    this.fabricationPatterns.set("mock-only-tests", {
      pattern: /jest\.mock.*\n.*it\(/gs,
      severity: "HIGH",
      description: "Test file appears to be mock-only",
      action: "REQUIRE_REVIEW",
      threshold: 0.2, // 20% mock usage limit
    });

    // Level 2: Quality Violations
    this.fabricationPatterns.set("any-type-usage", {
      pattern: /:\s*any[^a-zA-Z]/g,
      severity: "CRITICAL",
      description: "Usage of any type detected - zero tolerance policy",
      action: "BLOCK_COMMIT",
    });

    this.fabricationPatterns.set("excessive-mocking", {
      pattern: /jest\.(mock|fn)\(/g,
      severity: "MEDIUM",
      description: "Excessive mocking detected",
      action: "VALIDATE_RATIO",
      threshold: 0.2,
    });

    // Level 3: Cultural Compliance
    this.fabricationPatterns.set("forbidden-terminology", {
      pattern: /(customer|client|user|顧客)/gi,
      severity: "MEDIUM",
      description: "Forbidden terminology detected - must use お客様",
      action: "REQUIRE_CULTURAL_FIX",
    });

    // Level 4: Professional Naming Violations
    this.fabricationPatterns.set("fictional-references", {
      pattern: /(stark|tony|banner|hulk|rhodey|ultron|jarvis|friday)/gi,
      severity: "HIGH",
      description:
        "Marvel/fictional references violate professional naming standards",
      action: "REQUIRE_PROFESSIONAL_NAMING",
    });
  }

  async scanForFabrication(filePath) {
    try {
      const content = fs.readFileSync(filePath, "utf8");
      const violations = [];

      for (const [name, rule] of this.fabricationPatterns) {
        const matches = content.match(rule.pattern);
        if (matches) {
          violations.push({
            pattern: name,
            rule: rule,
            matches: matches,
            location: this.getMatchLocations(content, rule.pattern),
            severity: rule.severity,
            file: filePath,
          });
        }
      }

      return {
        file: filePath,
        violations: violations,
        riskLevel: this.calculateRiskLevel(violations),
        recommendedAction: this.getRecommendedAction(violations),
      };
    } catch (error) {
      console.error(`Error scanning ${filePath}:`, error.message);
      return { file: filePath, error: error.message };
    }
  }

  getMatchLocations(content, pattern) {
    const lines = content.split("\n");
    const locations = [];

    lines.forEach((line, index) => {
      if (line.match(pattern)) {
        locations.push({
          line: index + 1,
          content: line.trim(),
        });
      }
    });

    return locations;
  }

  calculateRiskLevel(violations) {
    const criticalCount = violations.filter(
      (v) => v.severity === "CRITICAL",
    ).length;
    const highCount = violations.filter((v) => v.severity === "HIGH").length;

    if (criticalCount > 0) return "CRITICAL";
    if (highCount > 2) return "HIGH";
    if (highCount > 0) return "MEDIUM";
    return "LOW";
  }

  getRecommendedAction(violations) {
    const actions = violations.map((v) => v.rule.action);

    if (actions.includes("EMERGENCY_STOP")) return "EMERGENCY_STOP";
    if (actions.includes("BLOCK_COMMIT")) return "BLOCK_COMMIT";
    if (actions.includes("REQUIRE_REVIEW")) return "REQUIRE_REVIEW";
    return "CONTINUE_MONITORING";
  }

  async validateTestExecution(testFile) {
    try {
      console.log(`🔍 Validating test execution for ${testFile}...`);

      // Run the specific test file with verbose output
      const result = execSync(
        `npm test -- "${testFile}" --verbose --no-coverage`,
        {
          encoding: "utf8",
          timeout: 30000,
        },
      );

      // Analyze execution output
      const testsRun = (result.match(/✓/g) || []).length;
      const testsFailed = (result.match(/✕/g) || []).length;
      const businessLogicCalls = this.extractBusinessLogicCalls(result);
      const mockCalls = this.extractMockCalls(result);

      return {
        executed: testsRun > 0,
        testsRun: testsRun,
        testsFailed: testsFailed,
        businessLogicCalled: businessLogicCalls.length > 0,
        mockRatio:
          mockCalls.length / (businessLogicCalls.length + mockCalls.length + 1),
        valid: testsRun > 0 && businessLogicCalls.length > 0,
        output: result,
      };
    } catch (error) {
      return {
        executed: false,
        error: error.message,
        valid: false,
      };
    }
  }

  extractBusinessLogicCalls(output) {
    // Look for actual service/component method calls in test output
    const businessLogicPatterns = [
      /calling.*Service\./gi,
      /executing.*Component/gi,
      /processing.*payment/gi,
      /validating.*cultural/gi,
    ];

    const calls = [];
    businessLogicPatterns.forEach((pattern) => {
      const matches = output.match(pattern) || [];
      calls.push(...matches);
    });

    return calls;
  }

  extractMockCalls(output) {
    // Look for mock function calls in test output
    const mockPatterns = [
      /mock.*called/gi,
      /jest\.fn\(\)/gi,
      /mockResolvedValue/gi,
      /mockImplementation/gi,
    ];

    const calls = [];
    mockPatterns.forEach((pattern) => {
      const matches = output.match(pattern) || [];
      calls.push(...matches);
    });

    return calls;
  }

  async validateCoverageAccuracy() {
    try {
      console.log("🔍 Validating coverage accuracy...");

      // Read coverage report
      const coveragePath = path.join(
        process.cwd(),
        "coverage/coverage-summary.json",
      );
      if (!fs.existsSync(coveragePath)) {
        return {
          accurate: false,
          reason: "No coverage report found",
        };
      }

      const coverage = JSON.parse(fs.readFileSync(coveragePath, "utf8"));

      // Run tests and count actual executions
      const testOutput = execSync("npm test -- --passWithNoTests", {
        encoding: "utf8",
      });
      const actualTestsRun = (testOutput.match(/✓/g) || []).length;

      // Validate coverage claims against execution
      if (coverage.total.lines.pct > 0 && actualTestsRun === 0) {
        return {
          accurate: false,
          reason:
            "FABRICATION DETECTED: Coverage reported but no tests executed",
          severity: "CRITICAL",
        };
      }

      if (coverage.total.lines.pct > 50 && actualTestsRun < 10) {
        return {
          accurate: false,
          reason: "SUSPICIOUS: High coverage with minimal test execution",
          severity: "HIGH",
        };
      }

      return {
        accurate: true,
        actualCoverage: coverage.total.lines.pct,
        testsExecuted: actualTestsRun,
      };
    } catch (error) {
      return {
        accurate: false,
        error: error.message,
      };
    }
  }

  alert(level, message, evidence = []) {
    const timestamp = new Date().toISOString();
    const alertData = {
      timestamp,
      level,
      message,
      evidence,
      system: "TruthGuardian",
    };

    // Console output with appropriate severity
    const symbols = {
      INFO: "ℹ️",
      WARNING: "⚠️",
      CRITICAL: "🚨",
      EMERGENCY: "🚨🚨🚨",
    };

    console.log(`${symbols[level]} [${level}] ${message}`);
    if (evidence.length > 0) {
      console.log("Evidence:");
      evidence.forEach((e) => console.log(`  - ${e}`));
    }

    // Log to file for audit trail
    const logFile = path.join(process.cwd(), "truth-guardian.log");
    fs.appendFileSync(logFile, JSON.stringify(alertData) + "\n");

    // Escalate if critical
    if (level === "CRITICAL" || level === "EMERGENCY") {
      this.escalateAlert(alertData);
    }

    return alertData;
  }

  escalateAlert(alertData) {
    console.log("🚨 ESCALATING ALERT TO HUMAN OVERSIGHT");

    // Create human notification file
    const notificationFile = path.join(process.cwd(), ".truth-guardian-alert");
    fs.writeFileSync(
      notificationFile,
      JSON.stringify(
        {
          ...alertData,
          requiresHumanIntervention: true,
          emergencyStopRecommended: alertData.level === "EMERGENCY",
        },
        null,
        2,
      ),
    );

    if (alertData.level === "EMERGENCY") {
      this.emergencyStop(alertData.message, alertData.evidence);
    }
  }

  emergencyStop(reason, evidence = []) {
    console.log("🚨🚨🚨 EMERGENCY STOP ACTIVATED 🚨🚨🚨");
    console.log(`Reason: ${reason}`);

    this.isEmergencyStopped = true;

    // Create emergency stop marker
    const emergencyFile = path.join(
      process.cwd(),
      ".truth-guardian-emergency-stop",
    );
    fs.writeFileSync(
      emergencyFile,
      JSON.stringify(
        {
          timestamp: new Date().toISOString(),
          reason: reason,
          evidence: evidence,
          stopAuthority: "TruthGuardian",
          requiresHumanAuthorization: true,
        },
        null,
        2,
      ),
    );

    // Alert human
    this.alert("EMERGENCY", `EMERGENCY STOP: ${reason}`, evidence);

    console.log("All development activity must be halted until human review.");
    console.log(
      "To resume: Remove .truth-guardian-emergency-stop file after resolving issues.",
    );

    return {
      stopped: true,
      reason: reason,
      timestamp: new Date(),
      requiresHumanIntervention: true,
    };
  }

  checkEmergencyStop() {
    const emergencyFile = path.join(
      process.cwd(),
      ".truth-guardian-emergency-stop",
    );
    if (fs.existsSync(emergencyFile)) {
      const stopData = JSON.parse(fs.readFileSync(emergencyFile, "utf8"));
      console.log("🚨 SYSTEM IN EMERGENCY STOP STATE");
      console.log(`Reason: ${stopData.reason}`);
      console.log(`Stopped at: ${stopData.timestamp}`);
      console.log("Human authorization required to resume operations.");
      return true;
    }
    return false;
  }

  async scanProject() {
    if (this.checkEmergencyStop()) {
      process.exit(1);
    }

    console.log(
      "🛡️ TruthGuardian: Scanning project for fabrication patterns...",
    );

    const scanResults = [];
    const testFiles = glob.sync("src/**/*.{test,spec}.{ts,tsx,js,jsx}");
    const sourceFiles = glob.sync("src/**/*.{ts,tsx,js,jsx}");
    const allFiles = [...testFiles, ...sourceFiles];

    let criticalViolations = 0;
    let totalViolations = 0;

    for (const file of allFiles) {
      const result = await this.scanForFabrication(file);
      scanResults.push(result);

      if (result.violations) {
        totalViolations += result.violations.length;
        criticalViolations += result.violations.filter(
          (v) => v.severity === "CRITICAL",
        ).length;

        // Log violations
        if (result.violations.length > 0) {
          console.log(`\n📁 ${file}:`);
          result.violations.forEach((violation) => {
            console.log(
              `  ${violation.severity === "CRITICAL" ? "🚨" : "⚠️"} ${violation.rule.description}`,
            );
            if (violation.locations && violation.locations.length > 0) {
              violation.locations.forEach((loc) => {
                console.log(`    Line ${loc.line}: ${loc.content}`);
              });
            }
          });
        }
      }
    }

    // Summary
    console.log(`\n📊 Scan Summary:`);
    console.log(`Files scanned: ${allFiles.length}`);
    console.log(`Total violations: ${totalViolations}`);
    console.log(`Critical violations: ${criticalViolations}`);

    // Check for emergency conditions
    if (criticalViolations > 0) {
      this.alert(
        "EMERGENCY",
        `Critical fabrication patterns detected in ${criticalViolations} locations`,
        [`${totalViolations} total violations across ${allFiles.length} files`],
      );
      return false;
    }

    if (totalViolations > 10) {
      this.alert(
        "CRITICAL",
        `High violation count: ${totalViolations} issues detected`,
        ["Systematic quality issues require immediate attention"],
      );
      return false;
    }

    if (totalViolations > 0) {
      this.alert(
        "WARNING",
        `Quality violations detected: ${totalViolations} issues`,
        ["Address violations to maintain code quality"],
      );
    } else {
      this.alert("INFO", "No fabrication patterns detected - system clean");
    }

    return totalViolations === 0;
  }

  async validateAllTests() {
    if (this.checkEmergencyStop()) {
      process.exit(1);
    }

    console.log("🧪 TruthGuardian: Validating test execution...");

    const testFiles = glob.sync("src/**/*.{test,spec}.{ts,tsx,js,jsx}");
    let passedValidation = 0;
    let failedValidation = 0;

    for (const testFile of testFiles) {
      const validation = await this.validateTestExecution(testFile);

      if (validation.valid) {
        passedValidation++;
        console.log(`✅ ${testFile}: Valid test execution`);
      } else {
        failedValidation++;
        console.log(
          `❌ ${testFile}: ${validation.error || "Invalid test execution"}`,
        );

        if (!validation.executed) {
          this.alert("CRITICAL", `Test file does not execute: ${testFile}`, [
            "Tests must actually run to provide value",
          ]);
        } else if (!validation.businessLogicCalled) {
          this.alert(
            "HIGH",
            `Test file does not test business logic: ${testFile}`,
            ["Mock-only tests provide false confidence"],
          );
        }
      }
    }

    console.log(`\n🧪 Test Validation Summary:`);
    console.log(`Tests passed validation: ${passedValidation}`);
    console.log(`Tests failed validation: ${failedValidation}`);

    return failedValidation === 0;
  }

  generateTruthReport() {
    console.log("📋 Generating TruthGuardian report...");

    const report = {
      timestamp: new Date().toISOString(),
      system: "TruthGuardian",
      version: "1.0.0",
      project: "SalonXJP Tablet POS",
      summary: {
        systemStatus: this.isEmergencyStopped
          ? "EMERGENCY_STOPPED"
          : "OPERATIONAL",
        currentAlertLevel: this.currentAlertLevel,
        fabricationRisk: "MONITORING",
      },
      recommendations: [
        "Continue monitoring for fabrication patterns",
        "Maintain zero tolerance for any types",
        "Require evidence for all coverage claims",
        "Human oversight for all critical changes",
      ],
    };

    const reportFile = path.join(process.cwd(), "truth-report.json");
    fs.writeFileSync(reportFile, JSON.stringify(report, null, 2));

    console.log(`📋 Report saved to: ${reportFile}`);
    return report;
  }
}

// CLI Interface
async function main() {
  const guardian = new TruthGuardian();

  const command = process.argv[2] || "scan";
  let exitCode = 0;

  try {
    switch (command) {
      case "scan":
        console.log("🛡️ Running full fabrication scan...");
        const scanPassed = await guardian.scanProject();
        exitCode = scanPassed ? 0 : 1;
        break;

      case "validate-tests":
        console.log("🧪 Validating test execution...");
        const testsPassed = await guardian.validateAllTests();
        exitCode = testsPassed ? 0 : 1;
        break;

      case "validate-coverage":
        console.log("📊 Validating coverage accuracy...");
        const coverageResult = await guardian.validateCoverageAccuracy();
        if (!coverageResult.accurate) {
          guardian.alert("CRITICAL", "Coverage validation failed", [
            coverageResult.reason,
          ]);
          exitCode = 1;
        }
        break;

      case "emergency-stop":
        const reason = process.argv[3] || "Manual emergency stop";
        guardian.emergencyStop(reason, ["Initiated by human operator"]);
        exitCode = 1;
        break;

      case "status":
        if (guardian.checkEmergencyStop()) {
          exitCode = 1;
        } else {
          console.log("✅ TruthGuardian: System operational");
        }
        break;

      case "report":
        guardian.generateTruthReport();
        break;

      default:
        console.log(
          "Usage: node truth-guardian.js [scan|validate-tests|validate-coverage|emergency-stop|status|report]",
        );
        exitCode = 1;
    }
  } catch (error) {
    console.error("🚨 TruthGuardian Error:", error.message);
    guardian.alert("CRITICAL", `System error: ${error.message}`, [error.stack]);
    exitCode = 1;
  }

  process.exit(exitCode);
}

if (require.main === module) {
  main();
}

module.exports = TruthGuardian;
